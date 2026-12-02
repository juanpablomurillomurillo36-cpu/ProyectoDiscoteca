/**
 * models/EventoServicio.js
 * ---------------------------------------------------------------------
 * Servicio solicitado para una fiesta privada (spec 015, portal del cliente).
 * Tabla `evento_servicios`, llave (id_evento, id_servicio). El precio
 * unitario se congela al momento de la solicitud.
 */

class EventoServicio {
  #idEvento;
  #idServicio;
  #cantidad;
  #precioUnitario;

  constructor({ idEvento, idServicio, cantidad = 1, precioUnitario }) {
    this.#idEvento = Number(idEvento);
    this.#idServicio = Number(idServicio);
    this.#cantidad = Number(cantidad);
    this.#precioUnitario = Number(precioUnitario);
  }

  get idServicio() {
    return this.#idServicio;
  }

  get cantidad() {
    return this.#cantidad;
  }

  get subtotal() {
    return Math.round(this.#cantidad * this.#precioUnitario * 100) / 100;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new EventoServicio({ idEvento: fila.id_evento, idServicio: fila.id_servicio, cantidad: fila.cantidad, precioUnitario: fila.precio_unitario });
  }

  aFilaBaseDatos() {
    return {
      id_evento: this.#idEvento,
      id_servicio: this.#idServicio,
      cantidad: this.#cantidad,
      precio_unitario: this.#precioUnitario.toFixed(2)
    };
  }
}

module.exports = { EventoServicio };
