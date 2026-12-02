/**
 * models/Venta.js
 * ---------------------------------------------------------------------
 * Venta (spec 017). Tabla `ventas`.
 *
 *   columna BD              <->  propiedad API
 *   id_venta                     id
 *   comprobante_no               numeroComprobante (V-000001, consecutivo, RN-33)
 *   fecha_venta                  fechaHora
 *   id_cliente                   cliente (null = consumidor final)
 *   id_pedido                    idPedido
 *   id_usuario                   idUsuario (cajero)
 *   metodo_pago                  metodoPago
 *   subtotal, descuento, impuesto, total
 *   puntos                       puntosOtorgados
 *   estado                       estado (pendiente = pendiente_pago de la spec)
 *   motivo_anulacion             motivoAnulacion
 *   existencias_descontadas      (control interno RN-34)
 */

const fechas = require('../utils/fechas');
const { REGLAS_VENTA: R } = require('../utils/constants');

class Venta {
  #id;
  #numeroComprobante;
  #fechaHora;
  #idCliente;
  #nombreCliente;
  #correoCliente;
  #idPedido;
  #idUsuario;
  #metodoPago;
  #impuesto;
  #puntosOtorgados;
  #estado;
  #motivoAnulacion;
  #existenciasDescontadas;
  #detalles;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#numeroComprobante = d.numeroComprobante ?? null;
    this.#fechaHora = d.fechaHora ?? new Date();
    this.#idCliente = d.idCliente === null || d.idCliente === undefined ? null : Number(d.idCliente);
    this.#nombreCliente = d.nombreCliente ?? null;
    this.#correoCliente = d.correoCliente ?? null;
    this.#idPedido = d.idPedido ?? null;
    this.#idUsuario = d.idUsuario ?? null;
    this.#metodoPago = d.metodoPago;
    this.#impuesto = Number(d.impuesto ?? 0);
    this.#puntosOtorgados = Number(d.puntosOtorgados ?? 0);
    this.#estado = d.estado ?? R.ESTADO.PAGADA;
    this.#motivoAnulacion = d.motivoAnulacion ?? null;
    this.#existenciasDescontadas = Boolean(d.existenciasDescontadas);
    this.#detalles = d.detalles ?? [];
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static numeroPara(id) {
    return `V-${String(id).padStart(6, '0')}`;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get numeroComprobante() {
    return this.#numeroComprobante;
  }

  set numeroComprobante(v) {
    this.#numeroComprobante = v;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get correoCliente() {
    return this.#correoCliente;
  }

  get idPedido() {
    return this.#idPedido;
  }

  get estado() {
    return this.#estado;
  }

  get detalles() {
    return [...this.#detalles];
  }

  get existenciasDescontadas() {
    return this.#existenciasDescontadas;
  }

  set existenciasDescontadas(v) {
    this.#existenciasDescontadas = Boolean(v);
  }

  get puntosOtorgados() {
    return this.#puntosOtorgados;
  }

  set puntosOtorgados(v) {
    this.#puntosOtorgados = Number(v);
  }

  // ---------- RN-33: el servidor calcula todo ----------

  get subtotal() {
    return Math.round(this.#detalles.reduce((s, d) => s + d.subtotal, 0) * 100) / 100;
  }

  get descuento() {
    return Math.round(this.#detalles.reduce((s, d) => s + d.descuento, 0) * 100) / 100;
  }

  get impuesto() {
    return this.#impuesto;
  }

  get total() {
    return Math.round((this.subtotal - this.descuento + this.#impuesto) * 100) / 100;
  }

  asignarDetalles(detalles) {
    this.#detalles = [...detalles];
    return this;
  }

  estaPagada() {
    return this.#estado === R.ESTADO.PAGADA;
  }

  estadosSiguientes() {
    return [...R.TRANSICIONES[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  cambiarEstado(estado, motivo = null) {
    this.#estado = estado;
    this.#motivoAnulacion = estado === R.ESTADO.ANULADA ? motivo : null;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return {
      numeroComprobante: this.#numeroComprobante,
      idCliente: this.#idCliente,
      metodoPago: this.#metodoPago,
      total: this.total,
      estado: this.#estado,
      puntos: this.#puntosOtorgados
    };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Venta({
      id: fila.id_venta,
      numeroComprobante: fila.comprobante_no,
      fechaHora: fila.fecha_venta,
      idCliente: fila.id_cliente,
      nombreCliente: fila.nombre_cliente ?? null,
      correoCliente: fila.correo_cliente ?? null,
      idPedido: fila.id_pedido,
      idUsuario: fila.id_usuario,
      metodoPago: fila.metodo_pago,
      impuesto: fila.impuesto,
      puntosOtorgados: fila.puntos ?? 0,
      estado: fila.estado,
      motivoAnulacion: fila.motivo_anulacion,
      existenciasDescontadas: Number(fila.existencias_descontadas) === 1,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      comprobante_no: this.#numeroComprobante,
      id_cliente: this.#idCliente,
      id_pedido: this.#idPedido,
      id_usuario: this.#idUsuario,
      fecha_venta: fechas.aFechaHoraMySQL(this.#fechaHora),
      metodo_pago: this.#metodoPago,
      subtotal: this.subtotal.toFixed(2),
      descuento: this.descuento.toFixed(2),
      impuesto: this.#impuesto.toFixed(2),
      total: this.total.toFixed(2),
      puntos: this.#puntosOtorgados,
      estado: this.#estado,
      motivo_anulacion: this.#motivoAnulacion,
      existencias_descontadas: this.#existenciasDescontadas ? 1 : 0,
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  toJSON() {
    return {
      id: this.#id,
      numeroComprobante: this.#numeroComprobante,
      fechaHora: fechas.aFechaHoraISO(this.#fechaHora),
      cliente: this.#idCliente === null ? { id: null, nombreCompleto: 'Consumidor final' } : { id: this.#idCliente, nombreCompleto: this.#nombreCliente },
      idPedido: this.#idPedido,
      idUsuario: this.#idUsuario,
      metodoPago: this.#metodoPago,
      items: this.#detalles.map((d) => d.toJSON()),
      subtotal: this.subtotal,
      descuento: this.descuento,
      impuesto: this.#impuesto,
      total: this.total,
      puntosOtorgados: this.#puntosOtorgados,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      motivoAnulacion: this.#motivoAnulacion,
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Venta };
