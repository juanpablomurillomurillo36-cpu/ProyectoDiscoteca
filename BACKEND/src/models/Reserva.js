/**
 * models/Reserva.js
 * ---------------------------------------------------------------------
 * Reserva de un espacio (spec 013). Tabla `reservas`.
 *
 *   columna BD          <->  propiedad API
 *   id_reserva               id
 *   codigo_qr                codigo          (unico, p. ej. R-7K2M9QXA)
 *   id_cliente               cliente: { id, nombreCompleto }
 *   id_espacio               espacio: { id, nombre, tipo }
 *   tipo_espacio             tipo            ('vip' <-> 'sala_vip')
 *   fecha + hora             inicio
 *   hora_fin                 fin             (al dia siguiente si hora_fin <= hora)
 *   numero_personas          numeroPersonas
 *   descuento                descuentoTotal  (suma de descuentos VIP de los servicios)
 *   estado, origen, observaciones
 */

const crypto = require('node:crypto');
const fechas = require('../utils/fechas');
const { AgendaEmpleado } = require('./AgendaEmpleado');
const { REGLAS_RESERVA: R } = require('../utils/constants');

class Reserva {
  #id;
  #codigo;
  #idCliente;
  #nombreCliente;
  #correoCliente;
  #idEspacio;
  #nombreEspacio;
  #tipo;
  #inicio;
  #fin;
  #numeroPersonas;
  #estado;
  #origen;
  #observaciones;
  #idUsuario;
  #detalles;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#codigo = d.codigo ?? Reserva.nuevoCodigo();
    this.#idCliente = Number(d.idCliente);
    this.#nombreCliente = d.nombreCliente ?? null;
    this.#correoCliente = d.correoCliente ?? null;
    this.#idEspacio = Number(d.idEspacio);
    this.#nombreEspacio = d.nombreEspacio ?? null;
    this.#tipo = d.tipo ?? null;
    this.#inicio = d.inicio instanceof Date ? d.inicio : AgendaEmpleado.aDate(d.inicio);
    this.#fin = d.fin instanceof Date ? d.fin : AgendaEmpleado.aDate(d.fin);
    this.#numeroPersonas = Number(d.numeroPersonas);
    this.#estado = d.estado ?? R.ESTADO.PENDIENTE;
    this.#origen = d.origen ?? R.ORIGEN.INTERNO;
    this.#observaciones = d.observaciones ?? null;
    this.#idUsuario = d.idUsuario ?? null;
    this.#detalles = d.detalles ?? [];
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static nuevoCodigo() {
    return `R-${crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)}`;
  }

  /** Fin por defecto: inicio + 4 h. */
  static finPorDefecto(inicio) {
    const d = inicio instanceof Date ? new Date(inicio) : AgendaEmpleado.aDate(inicio);
    d.setHours(d.getHours() + R.HORAS_POR_DEFECTO);
    return d;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get codigo() {
    return this.#codigo;
  }

  get idCliente() {
    return this.#idCliente;
  }

  set idCliente(v) {
    this.#idCliente = Number(v);
  }

  get correoCliente() {
    return this.#correoCliente;
  }

  get nombreCliente() {
    return this.#nombreCliente;
  }

  get idEspacio() {
    return this.#idEspacio;
  }

  get nombreEspacio() {
    return this.#nombreEspacio;
  }

  get inicio() {
    return this.#inicio;
  }

  get fin() {
    return this.#fin;
  }

  get numeroPersonas() {
    return this.#numeroPersonas;
  }

  set numeroPersonas(v) {
    this.#numeroPersonas = Number(v);
  }

  get observaciones() {
    return this.#observaciones;
  }

  set observaciones(v) {
    this.#observaciones = v;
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

  get descuentoTotal() {
    return Math.round(this.#detalles.reduce((s, d) => s + d.valorDescuento, 0) * 100) / 100;
  }

  get totalServicios() {
    return Math.round(this.#detalles.reduce((s, d) => s + d.neto, 0) * 100) / 100;
  }

  asignarEspacio(espacio) {
    this.#idEspacio = espacio.id;
    this.#nombreEspacio = espacio.nombre;
    this.#tipo = espacio.tipo;
  }

  asignarDetalles(detalles) {
    this.#detalles = [...detalles];
    return this;
  }

  reprogramar(inicio, fin) {
    this.#inicio = inicio instanceof Date ? inicio : AgendaEmpleado.aDate(inicio);
    this.#fin = fin instanceof Date ? fin : AgendaEmpleado.aDate(fin);
  }

  esFutura(ahora = new Date()) {
    return this.#inicio > ahora;
  }

  esEditable() {
    return R.ACTIVAS.includes(this.#estado);
  }

  estadosSiguientes() {
    return [...R.TRANSICIONES[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  /** RN-22 */
  esEliminable() {
    return R.ELIMINABLES.includes(this.#estado);
  }

  /** HU-88 esc. 3: el cliente cancela hasta 2 h antes. */
  clientePuedeCancelar(ahora = new Date()) {
    return this.#inicio - ahora >= R.HORAS_CANCELACION_CLIENTE * 60 * 60 * 1000;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    const j = this.toJSON();
    return {
      codigo: this.#codigo,
      idCliente: this.#idCliente,
      idEspacio: this.#idEspacio,
      inicio: j.inicio,
      fin: j.fin,
      numeroPersonas: this.#numeroPersonas,
      estado: this.#estado,
      servicios: this.#detalles.map((d) => d.toJSON())
    };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    const fecha = fechas.aFechaISO(fila.fecha);
    const hora = String(fila.hora).slice(0, 8);
    const horaFin = String(fila.hora_fin ?? fila.hora).slice(0, 8);
    const fechaFin = horaFin <= hora ? fechas.sumarDias(fecha, 1) : fecha;
    return new Reserva({
      id: fila.id_reserva,
      codigo: fila.codigo_qr,
      idCliente: fila.id_cliente,
      nombreCliente: fila.nombre_cliente ?? null,
      correoCliente: fila.correo_cliente ?? null,
      idEspacio: fila.id_espacio,
      nombreEspacio: fila.nombre_espacio ?? null,
      tipo: R.TIPO_API[fila.tipo_espacio] ?? fila.tipo_espacio,
      inicio: `${fecha}T${hora}`,
      fin: `${fechaFin}T${horaFin}`,
      numeroPersonas: fila.numero_personas,
      estado: fila.estado,
      origen: fila.origen,
      observaciones: fila.observaciones,
      idUsuario: fila.id_usuario,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    const inicio = fechas.aFechaHoraMySQL(this.#inicio);
    const fin = fechas.aFechaHoraMySQL(this.#fin);
    return {
      codigo_qr: this.#codigo,
      id_cliente: this.#idCliente,
      id_espacio: this.#idEspacio,
      tipo_espacio: R.TIPO_FISICO[this.#tipo] ?? this.#tipo,
      fecha: inicio.slice(0, 10),
      hora: inicio.slice(11),
      hora_fin: fin.slice(11),
      numero_personas: this.#numeroPersonas,
      descuento: this.descuentoTotal.toFixed(2),
      estado: this.#estado,
      origen: this.#origen,
      observaciones: this.#observaciones,
      id_usuario: this.#idUsuario,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const corta = (d) => fechas.aFechaHoraISO(d).slice(0, 16);
    return {
      id: this.#id,
      codigo: this.#codigo,
      cliente: { id: this.#idCliente, nombreCompleto: this.#nombreCliente },
      espacio: { id: this.#idEspacio, nombre: this.#nombreEspacio, tipo: this.#tipo },
      tipo: this.#tipo,
      fecha: corta(this.#inicio).slice(0, 10),
      inicio: corta(this.#inicio),
      fin: corta(this.#fin),
      numeroPersonas: this.#numeroPersonas,
      servicios: this.#detalles.map((d) => d.toJSON()),
      descuentoTotal: this.descuentoTotal,
      totalServicios: this.totalServicios,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      origen: this.#origen,
      observaciones: this.#observaciones,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Reserva };
