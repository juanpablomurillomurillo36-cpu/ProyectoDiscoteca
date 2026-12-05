/**
 * services/espacio.service.js
 * ---------------------------------------------------------------------
 * Espacios reservables: mesas y salas VIP (spec 013, HU-81) y su
 * disponibilidad (RN-21). reserva.service usa disponibles() y
 * tieneReservaQueCruza() para validar cada reserva.
 */

const db = require('../config/database');
const { Espacio } = require('../models/Espacio');
const { Reserva } = require('../models/Reserva');
const { AgendaEmpleado } = require('../models/AgendaEmpleado');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL } = require('../utils/consulta');
const { HTTP, CODIGO_ERROR, ESTADO, ESTADOS, REGLAS_RESERVA: R, BITACORA } = require('../utils/constants');

const COLUMNAS = `r.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente, c.email AS correo_cliente, e.nombre AS nombre_espacio`;
const DESDE = 'reservas r INNER JOIN clientes c ON c.id_cliente = r.id_cliente LEFT JOIN espacios e ON e.id_espacio = r.id_espacio';
const INICIO_SQL = 'TIMESTAMP(r.fecha, r.hora)';
const FIN_SQL = 'TIMESTAMP(IF(r.hora_fin <= r.hora, r.fecha + INTERVAL 1 DAY, r.fecha), r.hora_fin)';
function horario(fecha, horaInicio, horaFin) {
  const inicio = `${fecha}T${horaInicio.slice(0, 5)}`;
  if (!horaFin) return { inicio, fin: Reserva.finPorDefecto(inicio) };
  const fechaFin = horaFin.slice(0, 5) <= horaInicio.slice(0, 5) ? fechas.sumarDias(fecha, 1) : fecha;
  return { inicio, fin: `${fechaFin}T${horaFin.slice(0, 5)}` };
}

class EspacioService {
  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_RESERVAS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ espacios (HU-81)
  #validar(datos, creando) {
    const e = new ColectorErrores();
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 2, maximo: 40 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS_ESPACIO);
    if (hay('zona')) e.exigirTexto('zona', datos.zona, { requerido: false, maximo: 40 });
    if (hay('capacidad')) e.exigirEntero('capacidad', datos.capacidad, { minimo: 1, maximo: 100 });
    if (hay('consumoMinimo')) e.exigirNumero('consumoMinimo', datos.consumoMinimo, { requerido: false, minimo: 0, maximo: 99999999 });
    if (hay('precioReserva')) e.exigirNumero('precioReserva', datos.precioReserva, { requerido: false, minimo: 0, maximo: 99999999 });
    e.lanzarSiHay();
  }

  async #verificarNombre(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_espacio FROM espacios WHERE nombre = ? AND id_espacio <> ?', [nombre, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.ESPACIO.DUPLICADO);
  }

  #normalizar(datos) {
    const limpios = formato.soloCamposPermitidos(datos, Espacio.CAMPOS_EDITABLES);
    for (const [c, v] of Object.entries(limpios)) if (typeof v === 'string') limpios[c] = formato.limpiarTexto(v);
    return limpios;
  }

  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const espacio = new Espacio({ ...datos, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      const f = espacio.aFilaBaseDatos();
      const [r] = await conexion.execute(
        'INSERT INTO espacios (nombre, tipo, zona, capacidad, consumo_minimo, precio_reserva, estado, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [f.nombre, f.tipo, f.zona, f.capacidad, f.consumo_minimo, f.precio_reserva, f.estado, f.fecha_creacion]
      );
      espacio.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_ESPACIO, espacio.id, null, espacio.aInstantanea());
    });
    return this.obtenerPorId(espacio.id);
  }

  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ESPACIO, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL().siHay(filtros.tipo, 'tipo = ?').siHay(filtros.estado, 'estado = ?');
    const filas = await db.ejecutar(`SELECT * FROM espacios ${filtro.where} ORDER BY tipo, nombre`, filtro.parametros);
    return filas.map((f) => Espacio.desdeFila(f));
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno('SELECT * FROM espacios WHERE id_espacio = ?', [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.ESPACIO.NO_EXISTE(id));
    return Espacio.desdeFila(fila);
  }

  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Espacio.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM espacios WHERE id_espacio = ? FOR UPDATE', [id]);
      if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.ESPACIO.NO_EXISTE(id));
      const espacio = Espacio.desdeFila(filas[0]);
      const anterior = espacio.aInstantanea();
      for (const [c, v] of Object.entries(datos)) espacio[c] = v;
      const f = espacio.aFilaBaseDatos();
      await conexion.execute('UPDATE espacios SET nombre = ?, tipo = ?, zona = ?, capacidad = ?, consumo_minimo = ?, precio_reserva = ?, fecha_actualizacion = ? WHERE id_espacio = ?', [
        f.nombre,
        f.tipo,
        f.zona,
        f.capacidad,
        f.consumo_minimo,
        f.precio_reserva,
        fechas.ahoraMySQL(),
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_ESPACIO, id, anterior, espacio.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-81 esc. 2: con reservas futuras se listan y se pide `confirmar: true`. */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    e.exigirBooleano('confirmar', datos?.confirmar, { requerido: false });
    e.lanzarSiHay();
    let futuras = [];
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM espacios WHERE id_espacio = ? FOR UPDATE', [id]);
      if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.ESPACIO.NO_EXISTE(id));
      const espacio = Espacio.desdeFila(filas[0]);
      if (espacio.estado === datos.estado) throw AppError.reglaNegocio(MENSAJES.ESPACIO.MISMO_ESTADO(datos.estado));
      if (datos.estado === ESTADO.INACTIVO) {
        const [res] = await conexion.execute(
          `SELECT ${COLUMNAS} FROM ${DESDE} WHERE r.id_espacio = ? AND r.estado IN ('pendiente', 'confirmada') AND ${INICIO_SQL} >= NOW() ORDER BY r.fecha, r.hora`,
          [id]
        );
        futuras = res.map((f) => Reserva.desdeFila(f));
        if (futuras.length > 0 && datos.confirmar !== true) {
          throw new AppError(
            MENSAJES.ESPACIO.CONFIRMAR_INACTIVACION(futuras.length),
            HTTP.CONFLICTO,
            CODIGO_ERROR.REGLA_NEGOCIO,
            futuras.map((r) => ({ campo: 'reservas', mensaje: `${r.codigo} ${r.toJSON().inicio.replace('T', ' ')} (${r.estado})` }))
          );
        }
      }
      const anterior = espacio.estado;
      espacio.cambiarEstado(datos.estado);
      espacio.marcarActualizado();
      const f = espacio.aFilaBaseDatos();
      await conexion.execute('UPDATE espacios SET estado = ?, fecha_actualizacion = ? WHERE id_espacio = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_ESPACIO, id, { estado: anterior }, { estado: espacio.estado, reservasFuturas: futuras.map((r) => r.codigo) });
    });
    return { espacio: await this.obtenerPorId(id), reservasFuturas: futuras };
  }

  // ================================================================ disponibilidad (RN-21)
  /** Hay otra reserva activa que se cruza en horario o (2026-12-05) que es de la misma noche. */
  async tieneReservaQueCruza(conexion, idEspacio, inicio, fin, idExcluido = 0, noche = null) {
    const sql = `SELECT r.id_reserva FROM reservas r WHERE r.id_espacio = ? AND r.estado IN ('pendiente', 'confirmada') AND r.id_reserva <> ?
                 AND ((${INICIO_SQL} < ? AND ${FIN_SQL} > ?) OR r.fecha = ?) LIMIT 1`;
    const parametros = [idEspacio, idExcluido, fechas.aFechaHoraMySQL(fin), fechas.aFechaHoraMySQL(inicio), noche];
    const filas = conexion ? (await conexion.execute(sql, parametros))[0] : await db.ejecutar(sql, parametros);
    return filas.length > 0;
  }

  /**
   * GET /espacios/disponibles: activos, con capacidad, sin cruce y (2026-12-05) sin otra
   * reserva activa esa misma noche: un espacio se reserva una vez por noche.
   */
  async disponibles({ inicio, fin, personas = 1, tipo = null, excluirReserva = 0, noche = null }) {
    const filtro = new FiltroSQL().agregar("estado = 'activo'").agregar('capacidad >= ?', Number(personas));
    filtro.siHay(tipo, 'tipo = ?');
    if (noche) filtro.agregar("NOT EXISTS (SELECT 1 FROM reservas r WHERE r.id_espacio = espacios.id_espacio AND r.fecha = ? AND r.estado IN ('pendiente', 'confirmada') AND r.id_reserva <> ?)", noche, Number(excluirReserva) || 0);
    const filas = await db.ejecutar(`SELECT * FROM espacios ${filtro.where} ORDER BY capacidad, nombre`, filtro.parametros);
    const libres = [];
    for (const fila of filas) {
      if (!(await this.tieneReservaQueCruza(null, fila.id_espacio, inicio, fin, excluirReserva))) libres.push(Espacio.desdeFila(fila));
    }
    return libres;
  }

  async consultarDisponibles(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirFecha('fecha', filtros.fecha);
    e.exigirHora('horaInicio', filtros.horaInicio);
    e.exigirHora('horaFin', filtros.horaFin, { requerido: false });
    e.exigirEntero('personas', filtros.personas, { requerido: false, minimo: 1 });
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ESPACIO, { requerido: false });
    e.lanzarSiHay();
    const h = horario(filtros.fecha, filtros.horaInicio, filtros.horaFin);
    return this.disponibles({ inicio: AgendaEmpleado.aDate(h.inicio), fin: AgendaEmpleado.aDate(h.fin), personas: filtros.personas ?? 1, tipo: filtros.tipo, noche: filtros.fecha });
  }
}

module.exports = new EspacioService();
