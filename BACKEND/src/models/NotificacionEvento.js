/**
 * models/NotificacionEvento.js
 * ---------------------------------------------------------------------
 * Recordatorio enviado (o fallido) a un destinatario de una actividad de
 * la agenda de eventos (spec 015, HU-105, SC-001). Tabla `notificaciones_evento`.
 */

const fechas = require('../utils/fechas');

const ESTADO = Object.freeze({ PENDIENTE: 'pendiente', ENVIADA: 'enviada', FALLIDA: 'fallida' });

class NotificacionEvento {
  #id;
  #idAgendaEvento;
  #destinatario;
  #canal;
  #programadaPara;
  #enviadaEn;
  #estado;
  #error;

  constructor({ id = null, idAgendaEvento, destinatario, canal = null, programadaPara, enviadaEn = null, estado = ESTADO.PENDIENTE, error = null }) {
    this.#id = id;
    this.#idAgendaEvento = idAgendaEvento;
    this.#destinatario = destinatario;
    this.#canal = canal;
    this.#programadaPara = programadaPara;
    this.#enviadaEn = enviadaEn;
    this.#estado = estado;
    this.#error = error;
  }

  static get ESTADO() {
    return ESTADO;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get estado() {
    return this.#estado;
  }

  fueEnviada() {
    return this.#estado === ESTADO.ENVIADA;
  }

  marcarEnviada(fecha = new Date()) {
    this.#estado = ESTADO.ENVIADA;
    this.#enviadaEn = fecha;
    this.#error = null;
  }

  marcarFallida(motivo) {
    this.#estado = ESTADO.FALLIDA;
    this.#enviadaEn = null;
    this.#error = motivo;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new NotificacionEvento({
      id: fila.id_notificacion,
      idAgendaEvento: fila.id_agenda_evento,
      destinatario: fila.destinatario,
      canal: fila.canal,
      programadaPara: fila.programada_para,
      enviadaEn: fila.enviada_en,
      estado: fila.estado,
      error: fila.error
    });
  }

  aFilaBaseDatos() {
    return {
      id_agenda_evento: this.#idAgendaEvento,
      destinatario: this.#destinatario,
      canal: this.#canal,
      programada_para: fechas.aFechaHoraMySQL(this.#programadaPara),
      enviada_en: this.#enviadaEn === null ? null : fechas.aFechaHoraMySQL(this.#enviadaEn),
      estado: this.#estado,
      error: this.#error
    };
  }

  toJSON() {
    return {
      id: this.#id,
      destinatario: this.#destinatario,
      canal: this.#canal,
      programadaPara: fechas.aFechaHoraISO(this.#programadaPara),
      enviadaEn: fechas.aFechaHoraISO(this.#enviadaEn),
      estado: this.#estado,
      error: this.#error
    };
  }
}

module.exports = { NotificacionEvento };
