/**
 * models/AgendaEventoServicio.js
 * ---------------------------------------------------------------------
 * Servicio asignado a una actividad de la agenda de eventos (spec 015,
 * HU-103, FR-006). Tabla `agenda_evento_servicio`,
 * llave (id_agenda_evento, id_servicio).
 */

class AgendaEventoServicio {
  #idAgendaEvento;
  #idServicio;

  constructor({ idAgendaEvento, idServicio }) {
    this.#idAgendaEvento = Number(idAgendaEvento);
    this.#idServicio = Number(idServicio);
  }

  get idAgendaEvento() {
    return this.#idAgendaEvento;
  }

  get idServicio() {
    return this.#idServicio;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new AgendaEventoServicio({ idAgendaEvento: fila.id_agenda_evento, idServicio: fila.id_servicio });
  }

  aFilaBaseDatos() {
    return { id_agenda_evento: this.#idAgendaEvento, id_servicio: this.#idServicio };
  }
}

module.exports = { AgendaEventoServicio };
