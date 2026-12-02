/**
 * models/DetalleVenta.js
 * ---------------------------------------------------------------------
 * Item vendido (spec 017). Tabla `detalle_ventas`.
 *   subtotal = cantidad x precio (columna generada); descuento = monto (VIP + manual); neto = subtotal - descuento.
 */

class DetalleVenta {
  #idProducto;
  #idServicio;
  #nombre;
  #contieneAlcohol;
  #cantidad;
  #precioUnitario;
  #descuento;

  constructor({ idProducto = null, idServicio = null, nombre = null, contieneAlcohol = false, cantidad, precioUnitario, descuento = 0 }) {
    this.#idProducto = idProducto === null ? null : Number(idProducto);
    this.#idServicio = idServicio === null ? null : Number(idServicio);
    this.#nombre = nombre;
    this.#contieneAlcohol = Boolean(contieneAlcohol);
    this.#cantidad = Number(cantidad);
    this.#precioUnitario = Number(precioUnitario);
    this.#descuento = Number(descuento);
  }

  get idProducto() {
    return this.#idProducto;
  }

  get idServicio() {
    return this.#idServicio;
  }

  get cantidad() {
    return this.#cantidad;
  }

  esProducto() {
    return this.#idProducto !== null;
  }

  contieneAlcohol() {
    return this.#contieneAlcohol;
  }

  get subtotal() {
    return Math.round(this.#cantidad * this.#precioUnitario * 100) / 100;
  }

  get descuento() {
    return this.#descuento;
  }

  get neto() {
    return Math.round((this.subtotal - this.#descuento) * 100) / 100;
  }

  /** FR-002: descuento VIP (%) mas el descuento manual (monto). */
  aplicarDescuento(porcentajeVip = 0, manual = 0) {
    this.#descuento = Math.round((this.subtotal * Number(porcentajeVip)) / 100 * 100) / 100 + Number(manual);
  }

  static desdeFila(fila) {
    return new DetalleVenta({
      idProducto: fila.id_producto,
      idServicio: fila.id_servicio,
      nombre: fila.nombre_item ?? null,
      contieneAlcohol: Number(fila.contiene_alcohol ?? 0) === 1,
      cantidad: fila.cantidad,
      precioUnitario: fila.precio_unitario,
      descuento: fila.descuento
    });
  }

  aFila(idVenta) {
    return [idVenta, this.#idProducto, this.#idServicio, this.#cantidad, this.#precioUnitario.toFixed(2), this.#descuento.toFixed(2)];
  }

  toJSON() {
    return {
      tipo: this.esProducto() ? 'producto' : 'servicio',
      idProducto: this.#idProducto,
      idServicio: this.#idServicio,
      nombre: this.#nombre,
      cantidad: this.#cantidad,
      precioUnitario: this.#precioUnitario,
      subtotal: this.subtotal,
      descuento: this.#descuento,
      total: this.neto
    };
  }
}

module.exports = { DetalleVenta };
