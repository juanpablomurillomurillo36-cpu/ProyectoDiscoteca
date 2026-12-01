/**
 * models/DetallePedido.js
 * ---------------------------------------------------------------------
 * Item de un pedido (spec 016). Tabla `detalle_pedido`: un producto o un servicio.
 */

class DetallePedido {
  #idProducto;
  #idServicio;
  #nombre;
  #contieneAlcohol;
  #cantidad;
  #precioUnitario;

  constructor({ idProducto = null, idServicio = null, nombre = null, contieneAlcohol = false, cantidad, precioUnitario }) {
    this.#idProducto = idProducto === null ? null : Number(idProducto);
    this.#idServicio = idServicio === null ? null : Number(idServicio);
    this.#nombre = nombre;
    this.#contieneAlcohol = Boolean(contieneAlcohol);
    this.#cantidad = Number(cantidad);
    this.#precioUnitario = Number(precioUnitario);
  }

  get idProducto() {
    return this.#idProducto;
  }

  get idServicio() {
    return this.#idServicio;
  }

  get nombre() {
    return this.#nombre;
  }

  get cantidad() {
    return this.#cantidad;
  }

  get precioUnitario() {
    return this.#precioUnitario;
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

  static desdeFila(fila) {
    return new DetallePedido({
      idProducto: fila.id_producto,
      idServicio: fila.id_servicio,
      nombre: fila.nombre_item ?? null,
      contieneAlcohol: Number(fila.contiene_alcohol ?? 0) === 1,
      cantidad: fila.cantidad,
      precioUnitario: fila.precio_unitario
    });
  }

  aFila(idPedido) {
    return [idPedido, this.#idProducto, this.#idServicio, this.#cantidad, this.#precioUnitario.toFixed(2)];
  }

  toJSON() {
    return {
      tipo: this.esProducto() ? 'producto' : 'servicio',
      idProducto: this.#idProducto,
      idServicio: this.#idServicio,
      nombre: this.#nombre,
      cantidad: this.#cantidad,
      precioUnitario: this.#precioUnitario,
      subtotal: this.subtotal
    };
  }
}

module.exports = { DetallePedido };
