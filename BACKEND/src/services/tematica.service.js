/**
 * services/tematica.service.js
 * ---------------------------------------------------------------------
 * Catalogo de tematicas de las fichas tecnicas (spec 014, FR-011).
 * resolver() lo usa fichaTecnica.service: toma la tematica del catalogo o
 * crea una nueva con el nombre escrito (HU-94 esc. 2).
 *
 * Indicador de desempeno (spec 020)
 */

const db = require('../config/database');
const { Tematica } = require('../models/Tematica');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { BITACORA } = require('../utils/constants');
const { rangoIndicador, ordenSql, columnasEvento } = require('../utils/indicadores');

class TematicaService {
  // ================================================================ tematicas (FR-011)
  async listar() {
    const filas = await db.ejecutar("SELECT * FROM tematicas WHERE estado = 'activo' ORDER BY nombre");
    return filas.map((f) => Tematica.desdeFila(f));
  }

  async #insertar(conexion, nombre, autor) {
    const [ya] = await conexion.execute('SELECT * FROM tematicas WHERE nombre = ?', [nombre]);
    if (ya.length > 0) return Tematica.desdeFila(ya[0]);
    const tematica = new Tematica({ nombre });
    const f = tematica.aFilaBaseDatos();
    const [r] = await conexion.execute('INSERT INTO tematicas (nombre, estado, fecha_creacion) VALUES (?, ?, ?)', [f.nombre, f.estado, f.fecha_creacion]);
    tematica.id = r.insertId;
    await bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion: BITACORA.CREAR, entidad: BITACORA.ENTIDAD_TEMATICA, idEntidad: tematica.id, valorNuevo: { nombre } });
    return tematica;
  }

  async crear(datos, autor) {
    const nombre = formato.limpiarTexto(datos?.nombre);
    const e = new ColectorErrores();
    e.exigirTexto('nombre', nombre, { minimo: 3, maximo: 60 });
    e.lanzarSiHay();
    if ((await db.obtenerUno('SELECT id_tematica FROM tematicas WHERE nombre = ?', [nombre])) !== null) throw AppError.conflicto(MENSAJES.TEMATICA.DUPLICADA);
    return db.conTransaccion((conexion) => this.#insertar(conexion, nombre, autor));
  }

  async resolver(conexion, datos, autor) {
    if (datos.idTematica !== undefined && datos.idTematica !== null) {
      const [filas] = await conexion.execute("SELECT * FROM tematicas WHERE id_tematica = ? AND estado = 'activo'", [Number(datos.idTematica)]);
      if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idTematica', mensaje: MENSAJES.TEMATICA.NO_EXISTE(datos.idTematica) }]);
      return Tematica.desdeFila(filas[0]);
    }
    return this.#insertar(conexion, formato.limpiarTexto(datos.tematica), autor); // HU-94 esc. 2
  }

  // ================================================================ Indicador de desempeno (spec 020)

  /** HU-144 · FR-005: top 10 tematicas de eventos tematicos realizados (no cancelados) con su asistencia. */
  async topTematicas(filtros = {}) {
    const r = rangoIndicador(filtros);
    const filas = await db.ejecutar(
      `SELECT COALESCE(t.nombre, ev.tematica, 'Sin tematica') AS tematica, COUNT(*) AS eventos, SUM(x.asistencia) AS asistencia
       FROM evento ev LEFT JOIN ficha_tecnica ft ON ft.id_evento = ev.id_evento LEFT JOIN tematicas t ON t.id_tematica = ft.id_tematica
       INNER JOIN (SELECT ev.id_evento, ${columnasEvento()} FROM evento ev) x ON x.id_evento = ev.id_evento
       WHERE ev.tipo = 'tematico' AND ev.estado <> 'cancelado' AND ev.fecha BETWEEN ? AND ?
       GROUP BY tematica ORDER BY eventos ${ordenSql(filtros)}, asistencia ${ordenSql(filtros)}, tematica LIMIT 10`,
      [r.desde, r.hasta]
    );
    const tematicas = filas.map((f) => ({ tematica: f.tematica, eventos: Number(f.eventos), asistencia: Number(f.asistencia) }));
    return { ...r, orden: filtros.orden ?? 'desc', tematicas, sinDatos: tematicas.length === 0 };
  }
}

module.exports = new TematicaService();
