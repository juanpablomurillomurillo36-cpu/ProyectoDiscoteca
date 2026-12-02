/**
 * services/nivelVip.service.js
 * ---------------------------------------------------------------------
 * Niveles VIP y sus beneficios (spec 008, HU-54, FR-007, FR-008).
 * obtenerActivo(idNivel) lo usa clienteVip.service al asignar un nivel.
 */

const db = require('../config/database');
const { NivelVip } = require('../models/NivelVip');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL } = require('../utils/consulta');
const { ESTADO, ESTADOS, REGLAS_VIP, BITACORA } = require('../utils/constants');

const COLUMNAS_NIVEL = `n.*, (SELECT COUNT(*) FROM clientes_vip v WHERE v.id_nivel = n.id_nivel AND v.estado = 'activo') AS vip_activos`;

class NivelVipService {
  // ================================================================ niveles (HU-54)
  #validarNivel(datos, creando) {
    const e = new ColectorErrores();
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 30 });
    if (hay('descuentoReservas')) e.exigirNumero('descuentoReservas', datos.descuentoReservas, { minimo: 0, maximo: 100 });
    if (hay('descuentoConsumo')) e.exigirNumero('descuentoConsumo', datos.descuentoConsumo, { minimo: 0, maximo: 100 });
    if (hay('multiplicadorPuntos')) e.exigirNumero('multiplicadorPuntos', datos.multiplicadorPuntos, { minimo: 1, maximo: REGLAS_VIP.MULTIPLICADOR_MAXIMO });
    if (hay('accesoPrioritario')) e.exigirBooleano('accesoPrioritario', datos.accesoPrioritario);
    if (hay('beneficios')) e.exigirTexto('beneficios', datos.beneficios, { requerido: false, maximo: 500 });
    e.lanzarSiHay();
  }

  async #verificarNombreNivel(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_nivel FROM niveles_vip WHERE nombre = ? AND id_nivel <> ?', [nombre, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.NIVEL_VIP.DUPLICADO);
  }

  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor?.id ?? null,
      modulo: BITACORA.MODULO_VIP,
      accion,
      entidad,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL().siHay(filtros.estado, 'n.estado = ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS_NIVEL} FROM niveles_vip n ${filtro.where} ORDER BY n.multiplicador_puntos, n.nombre`, filtro.parametros);
    return filas.map((f) => NivelVip.desdeFila(f));
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS_NIVEL} FROM niveles_vip n WHERE n.id_nivel = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.NIVEL_VIP.NO_EXISTE(id));
    return NivelVip.desdeFila(fila);
  }

  async crear(datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, NivelVip.CAMPOS_EDITABLES);
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validarNivel(datos, true);
    await this.#verificarNombreNivel(datos.nombre);
    const nivel = new NivelVip({ ...datos, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      const f = nivel.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO niveles_vip (nombre, descuento_reservas, descuento_consumo, multiplicador_puntos, acceso_prioritario, beneficios, estado, fecha_creacion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [f.nombre, f.descuento_reservas, f.descuento_consumo, f.multiplicador_puntos, f.acceso_prioritario, f.beneficios, f.estado, f.fecha_creacion]
      );
      nivel.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_NIVEL_VIP, nivel.id, null, nivel.aInstantanea());
    });
    return this.obtenerPorId(nivel.id);
  }

  /** HU-54 esc. 1: los cambios aplican de inmediato a los VIP del nivel (beneficiosDe lee el nivel). */
  async actualizar(id, datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, NivelVip.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(NivelVip.CAMPOS_EDITABLES));
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validarNivel(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombreNivel(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM niveles_vip WHERE id_nivel = ? FOR UPDATE', [id]);
      if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.NIVEL_VIP.NO_EXISTE(id));
      const nivel = NivelVip.desdeFila(filas[0]);
      const anterior = nivel.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) nivel[campo] = valor;
      nivel.marcarActualizado();
      const f = nivel.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE niveles_vip SET nombre = ?, descuento_reservas = ?, descuento_consumo = ?, multiplicador_puntos = ?, acceso_prioritario = ?,
                beneficios = ?, fecha_actualizacion = ? WHERE id_nivel = ?`,
        [f.nombre, f.descuento_reservas, f.descuento_consumo, f.multiplicador_puntos, f.acceso_prioritario, f.beneficios, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_NIVEL_VIP, id, anterior, nivel.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-54 esc. 2: no se inactiva un nivel con VIP activos. */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM niveles_vip WHERE id_nivel = ? FOR UPDATE', [id]);
      if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.NIVEL_VIP.NO_EXISTE(id));
      const nivel = NivelVip.desdeFila(filas[0]);
      if (nivel.estado === datos.estado) throw AppError.reglaNegocio(MENSAJES.NIVEL_VIP.MISMO_ESTADO(datos.estado));
      if (datos.estado === ESTADO.INACTIVO) {
        const [[uso]] = await conexion.execute("SELECT COUNT(*) AS n FROM clientes_vip WHERE id_nivel = ? AND estado = 'activo'", [id]);
        if (Number(uso.n) > 0) throw AppError.reglaNegocio(MENSAJES.NIVEL_VIP.TIENE_VIP(Number(uso.n)));
      }
      const anterior = nivel.estado;
      nivel.cambiarEstado(datos.estado);
      nivel.marcarActualizado();
      const f = nivel.aFilaBaseDatos();
      await conexion.execute('UPDATE niveles_vip SET estado = ?, fecha_actualizacion = ? WHERE id_nivel = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_NIVEL_VIP, id, { estado: anterior }, { estado: nivel.estado });
    });
    return this.obtenerPorId(id);
  }

  async obtenerActivo(idNivel) {
    const nivel = await this.obtenerPorId(idNivel).catch((error) => {
      if (error instanceof AppError) {
        throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idNivel', mensaje: MENSAJES.NIVEL_VIP.NO_EXISTE(idNivel) }]);
      }
      throw error;
    });
    if (!nivel.estaActivo()) throw AppError.validacion(MENSAJES.NIVEL_VIP.INACTIVO, [{ campo: 'idNivel', mensaje: MENSAJES.NIVEL_VIP.INACTIVO }]);
    return nivel;
  }
}

module.exports = new NivelVipService();
