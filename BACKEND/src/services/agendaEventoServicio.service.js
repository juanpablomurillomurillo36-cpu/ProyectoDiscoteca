/**
 * services/agendaEventoServicio.service.js
 * ---------------------------------------------------------------------
 * Servicios asignados a cada actividad de la agenda de eventos (spec 015,
 * HU-103, FR-006). Tabla `agenda_evento_servicio`.
 * agendaEvento.service verifica que los servicios esten activos y llama a reemplazar().
 */

const db = require('../config/database');
const { AgendaEventoServicio } = require('../models/AgendaEventoServicio');

const agendaEventoService = () => require('./agendaEvento.service'); // carga perezosa: agendaEvento.service depende de este

class AgendaEventoServicioService {
  /** Deja exactamente esos servicios en la actividad (dentro de la transaccion del llamador). */
  async reemplazar(conexion, idAgendaEvento, idsServicios) {
    await conexion.execute('DELETE FROM agenda_evento_servicio WHERE id_agenda_evento = ?', [idAgendaEvento]);
    if (idsServicios.length === 0) return;
    const filas = idsServicios.map((idServicio) => new AgendaEventoServicio({ idAgendaEvento, idServicio }).aFilaBaseDatos());
    await conexion.execute(
      `INSERT INTO agenda_evento_servicio (id_agenda_evento, id_servicio) VALUES ${filas.map(() => '(?, ?)').join(', ')}`,
      filas.flatMap((f) => [f.id_agenda_evento, f.id_servicio])
    );
  }

  /** Servicios de la actividad con su nombre: [{ idServicio, nombre }]. */
  async deActividad(idAgendaEvento, conexion = null) {
    const sql = `SELECT x.id_agenda_evento, x.id_servicio, s.nombre FROM agenda_evento_servicio x
                 INNER JOIN servicios s ON s.id_servicio = x.id_servicio WHERE x.id_agenda_evento = ? ORDER BY s.nombre`;
    const filas = conexion ? (await conexion.execute(sql, [idAgendaEvento]))[0] : await db.ejecutar(sql, [idAgendaEvento]);
    return filas.map((f) => ({ idServicio: AgendaEventoServicio.desdeFila(f).idServicio, nombre: f.nombre }));
  }

  /** GET /agenda-eventos/:id/servicios */
  async listarDeActividad(idAgendaEvento) {
    await agendaEventoService().obtenerPorId(idAgendaEvento); // 404 si no existe
    return this.deActividad(idAgendaEvento);
  }
}

module.exports = new AgendaEventoServicioService();
