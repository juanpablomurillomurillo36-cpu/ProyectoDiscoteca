/**
 * models/MovimientoInventario.js
 * ---------------------------------------------------------------------
 * Kardex (spec 005, FR-005). Tabla `movimientos_inventario`.
 * cantidad con signo: + entrada, - salida.
 */

const fechas = require('../utils/fechas');

class MovimientoInventario {
  #id;
  #idProducto;
  #tipo;
  #cantidad;
  #stockResultante;
  #motivo;
  #documentoRef;
  #fechaReferencia;
  #idUsuario;
  #fecha;
  #nombreUsuario;

  constructor({
    id = null,
    idProducto,
    tipo,
    cantidad,
    stockResultante,
    motivo = null,
    documentoRef = null,
    fechaReferencia = null,
    idUsuario = null,
    fecha = new Date(),
    nombreUsuario = null
  }) {
    this.#id = id;
    this.#idProducto = idProducto;
    this.#tipo = tipo;
    this.#cantidad = Number(cantidad);
    this.#stockResultante = Number(stockResultante);
    this.#motivo = motivo;
    this.#documentoRef = documentoRef;
    this.#fechaReferencia = fechaReferencia;
    this.#idUsuario = idUsuario;
    this.#fecha = fecha;
    this.#nombreUsuario = nombreUsuario;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get tipo() {
    return this.#tipo;
  }

  get cantidad() {
    return this.#cantidad;
  }

  esEntrada() {
    return this.#cantidad > 0;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new MovimientoInventario({
      id: fila.id_movimiento,
      idProducto: fila.id_producto,
      tipo: fila.tipo,
      cantidad: fila.cantidad,
      stockResultante: fila.stock_resultante,
      motivo: fila.motivo,
      documentoRef: fila.documento_ref,
      fechaReferencia: fila.fecha_referencia,
      idUsuario: fila.id_usuario,
      fecha: fila.fecha,
      nombreUsuario: fila.nombre_usuario ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      id_producto: this.#idProducto,
      tipo: this.#tipo,
      cantidad: this.#cantidad,
      stock_resultante: this.#stockResultante,
      motivo: this.#motivo,
      documento_ref: this.#documentoRef,
      fecha_referencia: this.#fechaReferencia,
      id_usuario: this.#idUsuario,
      fecha: fechas.aFechaHoraMySQL(this.#fecha)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idProducto: this.#idProducto,
      tipo: this.#tipo,
      cantidad: this.#cantidad,
      stockResultante: this.#stockResultante,
      motivo: this.#motivo,
      documentoRef: this.#documentoRef,
      fechaReferencia: fechas.aFechaISO(this.#fechaReferencia),
      idUsuario: this.#idUsuario,
      nombreUsuario: this.#nombreUsuario,
      fecha: fechas.aFechaHoraISO(this.#fecha)
    };
  }
}

module.exports = { MovimientoInventario };
