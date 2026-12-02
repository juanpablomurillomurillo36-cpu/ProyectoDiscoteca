/**
 * services/reglaPuntos.service.js
 * ---------------------------------------------------------------------
 * Reglas de acumulacion de puntos (spec 019, HU-133, FR-001).
 * FR-011 (TBD-07): 1 punto por cada $ 1.000 y 10 por ingreso (reglas semilla configurables).
 * activas() la usa movimientoPuntos.service para calcular cada acumulacion.
 */

const db = require('../config/database');
const { ReglaPuntos } = require('../models/ReglaPuntos');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL } = require('../utils/consulta');
const { BITACORA } = require('../utils/constants');

const ESTADOS_REGLA = ['activa', 'inactiva'];
const COLUMNAS_REGLA = 'r.*, p.nombre AS nombre_producto, s.nombre AS nombre_servicio';
const DESDE_REGLA = 'reglas_puntos r LEFT JOIN productos p ON p.id_producto = r.id_producto LEFT JOIN servicios s ON s.id_servicio = r.id_servicio';

class ReglaPuntosService {
  #bitacora(conexion, idUsuario, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: idUsuario ?? null, modulo: BITACORA.MODULO_PUNTOS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ HU-133 reglas
  #validar(datos, creando) {
    const e = new ColectorErrores();
    if (creando) e.exigirValorDeLista('tipo', datos.tipo, ReglaPuntos.TIPOS);
    const tipo = datos.tipo;
    if (creando && tipo === 'por_producto') e.exigirId('idProducto', datos.idProducto);
    if (creando && tipo === 'por_servicio') e.exigirId('idServicio', datos.idServicio);
    if ((creando && tipo === 'por_valor') || Object.hasOwn(datos, 'valorBase')) e.exigirNumero('valorBase', datos.valorBase, { requerido: creando && tipo === 'por_valor', minimo: 1, maximo: 100000000 });
    if (creando || Object.hasOwn(datos, 'puntos')) e.exigirEntero('puntos', datos.puntos, { requerido: creando, minimo: 1, maximo: 100000 });
    e.exigirValorDeLista('estado', datos.estado, ESTADOS_REGLA, { requerido: false });
    e.lanzarSiHay();
  }

  /** Solo una regla activa por tipo (y por producto o servicio). */
  async #verificarUnica(conexion, regla, idExcluido = null) {
    const [filas] = await conexion.execute(
      `SELECT id_regla FROM reglas_puntos WHERE estado = 'activa' AND tipo = ? AND id_regla <> ? AND COALESCE(id_producto, 0) = ? AND COALESCE(id_servicio, 0) = ?`,
      [regla.tipo, idExcluido ?? 0, regla.idProducto ?? 0, regla.idServicio ?? 0]
    );
    if (filas.length > 0) throw AppError.conflicto(MENSAJES.PUNTOS.REGLA_DUPLICADA(filas[0].id_regla));
  }

  async obtenerPorId(id) {
    const regla = ReglaPuntos.desdeFila(await db.obtenerUno(`SELECT ${COLUMNAS_REGLA} FROM ${DESDE_REGLA} WHERE r.id_regla = ?`, [id]));
    if (regla === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.REGLA_NO_EXISTE(id));
    return regla;
  }

  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, ReglaPuntos.TIPOS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS_REGLA, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.tipo, 'r.tipo = ?');
    filtro.siHay(filtros.estado, 'r.estado = ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS_REGLA} FROM ${DESDE_REGLA} ${filtro.where} ORDER BY FIELD(r.tipo, 'por_valor', 'por_ingreso', 'por_producto', 'por_servicio'), r.id_regla`, filtro.parametros);
    return filas.map((f) => ReglaPuntos.desdeFila(f));
  }

  async crear(datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, ['tipo', 'idProducto', 'idServicio', 'valorBase', 'puntos', 'estado']);
    this.#validar(datos, true);
    const regla = new ReglaPuntos({
      tipo: datos.tipo,
      idProducto: datos.tipo === 'por_producto' ? Number(datos.idProducto) : null,
      idServicio: datos.tipo === 'por_servicio' ? Number(datos.idServicio) : null,
      valorBase: datos.tipo === 'por_valor' ? datos.valorBase : null,
      puntos: datos.puntos,
      estado: datos.estado ?? 'activa'
    });
    await db.conTransaccion(async (conexion) => {
      if (regla.idProducto !== null) {
        const [p] = await conexion.execute('SELECT id_producto FROM productos WHERE id_producto = ?', [regla.idProducto]);
        if (p.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idProducto', mensaje: MENSAJES.PRODUCTO.NO_EXISTE(regla.idProducto) }]);
      }
      if (regla.idServicio !== null) {
        const [s] = await conexion.execute('SELECT id_servicio FROM servicios WHERE id_servicio = ?', [regla.idServicio]);
        if (s.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idServicio', mensaje: MENSAJES.SERVICIO.NO_EXISTE(regla.idServicio) }]);
      }
      if (regla.estaActiva()) await this.#verificarUnica(conexion, regla);
      const f = regla.aFilaBaseDatos();
      const columnas = Object.keys(f);
      const [r] = await conexion.execute(`INSERT INTO reglas_puntos (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      regla.id = r.insertId;
      await this.#bitacora(conexion, autor.id, BITACORA.CREAR, BITACORA.ENTIDAD_REGLA_PUNTOS, regla.id, null, regla.aInstantanea());
    });
    return this.obtenerPorId(regla.id);
  }

  async actualizar(id, datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, ReglaPuntos.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(ReglaPuntos.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM reglas_puntos WHERE id_regla = ? FOR UPDATE', [id]);
      const regla = ReglaPuntos.desdeFila(filas[0]);
      if (regla === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.REGLA_NO_EXISTE(id));
      if (Object.hasOwn(datos, 'valorBase') && regla.tipo !== 'por_valor') {
        throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'valorBase', mensaje: MENSAJES.PUNTOS.VALOR_BASE_SOLO_POR_VALOR }]);
      }
      const anterior = regla.aInstantanea();
      regla.aplicarCambios(datos);
      if (regla.estaActiva()) await this.#verificarUnica(conexion, regla, id);
      const f = regla.aFilaBaseDatos();
      await conexion.execute('UPDATE reglas_puntos SET valor_base = ?, puntos = ?, estado = ?, fecha_actualizacion = ? WHERE id_regla = ?', [f.valor_base, f.puntos, f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor.id, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_REGLA_PUNTOS, id, anterior, regla.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  async activas(conexion) {
    const [filas] = await conexion.execute("SELECT * FROM reglas_puntos WHERE estado = 'activa'");
    return filas.map((f) => ReglaPuntos.desdeFila(f));
  }
}

module.exports = new ReglaPuntosService();
