/**
 * services/notificacionEvento.service.js
 * ---------------------------------------------------------------------
 * Recordatorios enviados (o fallidos) de las actividades de eventos
 * (spec 015, HU-105, FR-008, FR-009, SC-001). Tabla `notificaciones_evento`.
 * agendaEvento.service los genera; aqui se guardan y se consultan.
 */

const db = require('../config/database');
const { NotificacionEvento } = require('../models/NotificacionEvento');

const agendaEventoService = () => require('./agendaEvento.service'); // carga perezosa: agendaEvento.service depende de este

class NotificacionEventoService {
  /** Un destinatario recibe un solo recordatorio por actividad. */
  async existe(idAgendaEvento, destinatario) {
    const fila = await db.obtenerUno('SELECT id_notificacion FROM notificaciones_evento WHERE id_agenda_evento = ? AND destinatario = ?', [
      idAgendaEvento,
      destinatario
    ]);
    return fila !== null;
  }

  async registrar(notificacion) {
    const f = notificacion.aFilaBaseDatos();
    const r = await db.ejecutar(
      'INSERT INTO notificaciones_evento (id_agenda_evento, destinatario, canal, programada_para, enviada_en, estado, error) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [f.id_agenda_evento, f.destinatario, f.canal, f.programada_para, f.enviada_en, f.estado, f.error]
    );
    notificacion.id = r.insertId;
    return notificacion;
  }

  /** GET /agenda-eventos/:id/notificaciones */
  async listarDeActividad(idAgendaEvento) {
    await agendaEventoService().obtenerPorId(idAgendaEvento); // 404 si no existe
    const filas = await db.ejecutar('SELECT * FROM notificaciones_evento WHERE id_agenda_evento = ? ORDER BY id_notificacion', [idAgendaEvento]);
    return filas.map((fila) => NotificacionEvento.desdeFila(fila));
  }
}

module.exports = new NotificacionEventoService();
