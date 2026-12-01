/**
 * models/DetalleReserva.js
 * ---------------------------------------------------------------------
 * Servicio adicional de una reserva (spec 013). Tabla `detalle_reserva`.
 * subtotal (columna generada) = cantidad x precio; neto = subtotal - descuento VIP (FR-004).
 * El precio queda guardado: si el servicio cambia de precio, la reserva conserva el pactado (010).
 */

class DetalleReserva {
  #idServicio;
  #nombreServicio;
  #cantidad;
  #precioUnitario;
  #descuento; // %

  constructor({ idServicio, nombreServicio = null, cantidad, precioUnitario, descuento = 0 }) {
    this.#idServicio = Number(idServicio);
    this.#nombreServicio = nombreServicio;
    this.#cantidad = Number(cantidad);
    this.#precioUnitario = Number(precioUnitario);
    this.#descuento = Number(descuento);
  }

  get idServicio() {
    return this.#idServicio;
  }

  get subtotal() {
    return Math.round(this.#cantidad * this.#precioUnitario * 100) / 100;
  }

  get valorDescuento() {
    return Math.round(this.subtotal * this.#descuento) / 100;
  }

  get neto() {
    return Math.round((this.subtotal - this.valorDescuento) * 100) / 100;
  }

  static desdeFila(fila) {
    return new DetalleReserva({
      idServicio: fila.id_servicio,
      nombreServicio: fila.nombre_servicio ?? null,
      cantidad: fila.cantidad,
      precioUnitario: fila.precio_unitario,
      descuento: fila.descuento
    });
  }

  aFilaBaseDatos(idReserva) {
    return [idReserva, this.#idServicio, this.#cantidad, this.#precioUnitario.toFixed(2), this.#descuento.toFixed(2)];
  }

  toJSON() {
    return {
      idServicio: this.#idServicio,
      servicio: this.#nombreServicio,
      cantidad: this.#cantidad,
      precioUnitario: this.#precioUnitario,
      descuentoPorcentaje: this.#descuento,
      subtotal: this.subtotal,
      descuento: this.valorDescuento,
      total: this.neto
    };
  }
}

module.exports = { DetalleReserva };
