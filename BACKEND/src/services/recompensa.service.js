/**
 * services/recompensa.service.js
 * ---------------------------------------------------------------------
 * Catalogo de recompensas canjeables (spec 019, HU-134, FR-002).
 */

const db = require('../config/database');
const { Recompensa } = require('../models/Recompensa');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { BITACORA } = require('../utils/constants');

const ESTADOS_REGLA = ['activa', 'inactiva'];
const COLUMNAS_RECOMPENSA = 'k.*, p.nombre AS nombre_producto';
const DESDE_RECOMPENSA = 'recompensas k LEFT JOIN productos p ON p.id_producto = k.id_producto';

class RecompensaService {
  #bitacora(conexion, idUsuario, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: idUsuario ?? null, modulo: BITACORA.MODULO_PUNTOS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ HU-134 recompensas
  #validar(datos, creando) {
    const e = new ColectorErrores();
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 80 });
    if (Object.hasOwn(datos, 'descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 255 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, Recompensa.TIPOS);
    if (hay('puntosRequeridos')) e.exigirEntero('puntosRequeridos', datos.puntosRequeridos, { minimo: 1, maximo: 1000000 });
    e.exigirId('idProducto', datos.idProducto, { requerido: false });
    e.exigirNumero('valorDescuento', datos.valorDescuento, { requerido: false, minimo: 1 });
    e.exigirEntero('stock', datos.stock, { requerido: false, minimo: 0, maximo: 1000000 });
    e.exigirValorDeLista('estado', datos.estado, ESTADOS_REGLA, { requerido: false });
    e.lanzarSiHay();
  }

  /** FR-002: producto gratis exige producto; descuento exige valor. */
  #coherencia(recompensa) {
    if (recompensa.tipo === 'producto_gratis' && recompensa.idProducto === null) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idProducto', mensaje: MENSAJES.PUNTOS.PRODUCTO_REQUERIDO }]);
    }
    if (recompensa.tipo === 'descuento' && !(recompensa.valorDescuento > 0)) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'valorDescuento', mensaje: MENSAJES.PUNTOS.DESCUENTO_REQUERIDO }]);
    }
  }

  async #verificarNombre(nombre, idExcluido = null) {
    const fila = await db.obtenerUno('SELECT id_recompensa FROM recompensas WHERE nombre = ? AND id_recompensa <> ?', [nombre, idExcluido ?? 0]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.PUNTOS.RECOMPENSA_DUPLICADA);
  }

  async #verificarProducto(conexion, idProducto) {
    if (idProducto === null || idProducto === undefined) return;
    const [p] = await conexion.execute('SELECT id_producto FROM productos WHERE id_producto = ?', [Number(idProducto)]);
    if (p.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idProducto', mensaje: MENSAJES.PRODUCTO.NO_EXISTE(idProducto) }]);
  }

  async obtenerPorId(id) {
    const recompensa = Recompensa.desdeFila(await db.obtenerUno(`SELECT ${COLUMNAS_RECOMPENSA} FROM ${DESDE_RECOMPENSA} WHERE k.id_recompensa = ?`, [id]));
    if (recompensa === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.RECOMPENSA_NO_EXISTE(id));
    return recompensa;
  }

  /** ?q (nombre), ?tipo, ?estado, ?disponibles=true */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, Recompensa.TIPOS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS_REGLA, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    filtro.siHay(texto, 'k.nombre LIKE ?', patronLike(texto));
    filtro.siHay(filtros.tipo, 'k.tipo = ?');
    filtro.siHay(filtros.estado, 'k.estado = ?');
    if (String(filtros.disponibles) === 'true') filtro.agregar("k.estado = 'activa' AND (k.stock IS NULL OR k.stock > 0)");
    const pagina = await listarPaginado({ select: COLUMNAS_RECOMPENSA, desde: DESDE_RECOMPENSA, filtro, orden: 'k.puntos_requeridos, k.nombre', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Recompensa.desdeFila(f)) };
  }

  async crear(datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, Recompensa.CAMPOS_EDITABLES);
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validar(datos, true);
    const recompensa = new Recompensa(datos);
    this.#coherencia(recompensa);
    await this.#verificarNombre(recompensa.nombre);
    await db.conTransaccion(async (conexion) => {
      await this.#verificarProducto(conexion, recompensa.idProducto);
      const f = recompensa.aFilaBaseDatos();
      const columnas = Object.keys(f);
      const [r] = await conexion.execute(`INSERT INTO recompensas (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      recompensa.id = r.insertId;
      await this.#bitacora(conexion, autor.id, BITACORA.CREAR, BITACORA.ENTIDAD_RECOMPENSA, recompensa.id, null, recompensa.aInstantanea());
    });
    return this.obtenerPorId(recompensa.id);
  }

  async actualizar(id, datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, Recompensa.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Recompensa.CAMPOS_EDITABLES));
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM recompensas WHERE id_recompensa = ? FOR UPDATE', [id]);
      const recompensa = Recompensa.desdeFila(filas[0]);
      if (recompensa === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.RECOMPENSA_NO_EXISTE(id));
      const anterior = recompensa.aInstantanea();
      recompensa.aplicarCambios(datos);
      this.#coherencia(recompensa);
      await this.#verificarProducto(conexion, recompensa.idProducto);
      const f = recompensa.aFilaBaseDatos();
      await conexion.execute(
        'UPDATE recompensas SET nombre = ?, descripcion = ?, tipo = ?, puntos_requeridos = ?, id_producto = ?, valor_descuento = ?, stock = ?, estado = ?, fecha_actualizacion = ? WHERE id_recompensa = ?',
        [f.nombre, f.descripcion, f.tipo, f.puntos_requeridos, f.id_producto, f.valor_descuento, f.stock, f.estado, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor.id, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_RECOMPENSA, id, anterior, recompensa.aInstantanea());
    });
    return this.obtenerPorId(id);
  }
}

module.exports = new RecompensaService();
