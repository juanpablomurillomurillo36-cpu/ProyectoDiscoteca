/**
 * models/Pedido.js
 * ---------------------------------------------------------------------
 * Pedido de consumo en el local (spec 016). Tabla `pedidos`.
 *
 *   columna BD             <->  propiedad API
 *   id_pedido                   id
 *   numero                      numero          (P-000001)
 *   fecha_hora                  fechaHora       (servidor)
 *   id_cliente                  cliente         (opcional, FR-007)
 *   id_espacio, ubicacion       espacio, ubicacion (barra, mesa o sala)
 *   id_reserva                  idReserva       (pre-pedidos del cliente)
 *   id_empleado                 mesero
 *   metodo_pago_previsto        metodoPagoPrevisto
 *   total, estado, origen       total, estado (RN-31), origen
 *   fecha_entrega               fechaEntrega    (tiempo de entrega del reporte)
 */

const fechas = require('../utils/fechas');
const { REGLAS_PEDIDO: R } = require('../utils/constants');

class Pedido {
  #id;
  #numero;
  #fechaHora;
  #idCliente;
  #nombreCliente;
  #correoCliente;
  #idEspacio;
  #idReserva;
  #ubicacion;
  #idEmpleado;
  #nombreEmpleado;
  #metodoPagoPrevisto;
  #total;
  #estado;
  #origen;
  #fechaEntrega;
  #idUsuario;
  #detalles;
  #fechaActualizacion;
  #fechaAsociacionCliente;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#numero = d.numero ?? null;
    this.#fechaHora = d.fechaHora ?? new Date();
    this.#idCliente = d.idCliente === null || d.idCliente === undefined ? null : Number(d.idCliente);
    this.#nombreCliente = d.nombreCliente ?? null;
    this.#correoCliente = d.correoCliente ?? null;
    this.#idEspacio = d.idEspacio === null || d.idEspacio === undefined ? null : Number(d.idEspacio);
    this.#idReserva = d.idReserva === null || d.idReserva === undefined ? null : Number(d.idReserva);
    this.#ubicacion = d.ubicacion;
    this.#idEmpleado = d.idEmpleado === null || d.idEmpleado === undefined ? null : Number(d.idEmpleado);
    this.#nombreEmpleado = d.nombreEmpleado ?? null;
    this.#metodoPagoPrevisto = d.metodoPagoPrevisto;
    this.#total = Number(d.total ?? 0);
    this.#estado = d.estado ?? R.ESTADO.PENDIENTE;
    this.#origen = d.origen ?? R.ORIGEN.INTERNO;
    this.#fechaEntrega = d.fechaEntrega ?? null;
    this.#idUsuario = d.idUsuario ?? null;
    this.#detalles = d.detalles ?? [];
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
    this.#fechaAsociacionCliente = d.fechaAsociacionCliente ?? null;
  }

  static numeroPara(id) {
    return `P-${String(id).padStart(6, '0')}`;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get numero() {
    return this.#numero;
  }

  set numero(v) {
    this.#numero = v;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get correoCliente() {
    return this.#correoCliente;
  }

  get nombreCliente() {
    return this.#nombreCliente;
  }

  get idReserva() {
    return this.#idReserva;
  }

  get ubicacion() {
    return this.#ubicacion;
  }

  set ubicacion(v) {
    this.#ubicacion = v;
  }

  get idEspacio() {
    return this.#idEspacio;
  }

  set idEspacio(v) {
    this.#idEspacio = v === null ? null : Number(v);
  }

  get metodoPagoPrevisto() {
    return this.#metodoPagoPrevisto;
  }

  set metodoPagoPrevisto(v) {
    this.#metodoPagoPrevisto = v;
  }

  get total() {
    return this.#total;
  }

  get estado() {
    return this.#estado;
  }

  get origen() {
    return this.#origen;
  }

  get detalles() {
    return [...this.#detalles];
  }

  asignarDetalles(detalles) {
    this.#detalles = [...detalles];
    this.#total = Math.round(this.#detalles.reduce((s, d) => s + d.subtotal, 0) * 100) / 100;
    return this;
  }

  asociarCliente(idCliente, fecha = new Date()) {
    this.#idCliente = Number(idCliente);
    this.#fechaAsociacionCliente = fecha;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  /** RN-32: solo antes de entregarse. */
  esEditable() {
    return R.EDITABLES.includes(this.#estado);
  }

  estadosSiguientes() {
    return [...R.TRANSICIONES[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  cambiarEstado(estado, fecha = new Date()) {
    this.#estado = estado;
    if (estado === R.ESTADO.ENTREGADO) this.#fechaEntrega = fecha;
  }

  aInstantanea() {
    return {
      ubicacion: this.#ubicacion,
      idCliente: this.#idCliente,
      metodoPagoPrevisto: this.#metodoPagoPrevisto,
      total: this.#total,
      estado: this.#estado,
      items: this.#detalles.map((d) => ({ idProducto: d.idProducto, idServicio: d.idServicio, cantidad: d.cantidad }))
    };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Pedido({
      id: fila.id_pedido,
      numero: fila.numero,
      fechaHora: fila.fecha_hora,
      idCliente: fila.id_cliente,
      nombreCliente: fila.nombre_cliente ?? null,
      correoCliente: fila.correo_cliente ?? null,
      idEspacio: fila.id_espacio,
      idReserva: fila.id_reserva,
      ubicacion: fila.ubicacion,
      idEmpleado: fila.id_empleado,
      nombreEmpleado: fila.nombre_empleado ?? null,
      metodoPagoPrevisto: fila.metodo_pago_previsto,
      total: fila.total,
      estado: fila.estado,
      origen: fila.origen,
      fechaEntrega: fila.fecha_entrega,
      idUsuario: fila.id_usuario,
      fechaActualizacion: fila.fecha_actualizacion,
      fechaAsociacionCliente: fila.fecha_asociacion_cliente ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      numero: this.#numero,
      fecha_hora: fechas.aFechaHoraMySQL(this.#fechaHora),
      id_cliente: this.#idCliente,
      id_espacio: this.#idEspacio,
      id_reserva: this.#idReserva,
      ubicacion: this.#ubicacion,
      id_empleado: this.#idEmpleado,
      metodo_pago_previsto: this.#metodoPagoPrevisto,
      total: this.#total.toFixed(2),
      estado: this.#estado,
      origen: this.#origen,
      id_usuario: this.#idUsuario,
      fecha_asociacion_cliente: this.#fechaAsociacionCliente ? fechas.aFechaHoraMySQL(this.#fechaAsociacionCliente) : null,
      fecha_entrega: this.#fechaEntrega ? fechas.aFechaHoraMySQL(this.#fechaEntrega) : null,
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  toJSON() {
    return {
      id: this.#id,
      numero: this.#numero,
      fechaHora: fechas.aFechaHoraISO(this.#fechaHora),
      cliente: this.#idCliente === null ? null : { id: this.#idCliente, nombreCompleto: this.#nombreCliente },
      idEspacio: this.#idEspacio,
      idReserva: this.#idReserva,
      ubicacion: this.#ubicacion,
      mesero: this.#idEmpleado === null ? null : { id: this.#idEmpleado, nombreCompleto: this.#nombreEmpleado },
      metodoPagoPrevisto: this.#metodoPagoPrevisto,
      items: this.#detalles.map((d) => d.toJSON()),
      total: this.#total,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      origen: this.#origen,
      fechaEntrega: fechas.aFechaHoraISO(this.#fechaEntrega),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Pedido };
