/**
 * models/DetalleCompra.js
 * ---------------------------------------------------------------------
 * CompraDetalle (spec 006). Tabla `detalle_compras`.
 *   precio_unitario <-> costoUnitario ; subtotal es columna generada.
 */

class DetalleCompra {
  #id;
  #idProducto;
  #codigoProducto;
  #nombreProducto;
  #cantidad;
  #costoUnitario;

  constructor({ id = null, idProducto, codigoProducto = null, nombreProducto = null, cantidad, costoUnitario }) {
    this.#id = id;
    this.#idProducto = Number(idProducto);
    this.#codigoProducto = codigoProducto;
    this.#nombreProducto = nombreProducto;
    this.#cantidad = Number(cantidad);
    this.#costoUnitario = Number(costoUnitario);
  }

  get idProducto() {
    return this.#idProducto;
  }

  get cantidad() {
    return this.#cantidad;
  }

  get costoUnitario() {
    return this.#costoUnitario;
  }

  get subtotal() {
    return Math.round(this.#cantidad * this.#costoUnitario * 100) / 100;
  }

  static desdeFila(fila) {
    return new DetalleCompra({
      id: fila.id_detalle_compra,
      idProducto: fila.id_producto,
      codigoProducto: fila.codigo ?? null,
      nombreProducto: fila.nombre ?? null,
      cantidad: fila.cantidad,
      costoUnitario: fila.precio_unitario
    });
  }

  static desdeJSON(datos) {
    return new DetalleCompra({ idProducto: datos.idProducto, cantidad: datos.cantidad, costoUnitario: datos.costoUnitario });
  }

  aFilaBaseDatos(idCompra) {
    return { id_compra: idCompra, id_producto: this.#idProducto, cantidad: this.#cantidad, precio_unitario: this.#costoUnitario.toFixed(2) };
  }

  toJSON() {
    return {
      id: this.#id,
      idProducto: this.#idProducto,
      codigo: this.#codigoProducto,
      producto: this.#nombreProducto,
      cantidad: this.#cantidad,
      costoUnitario: this.#costoUnitario,
      subtotal: this.subtotal
    };
  }
}

module.exports = { DetalleCompra };
