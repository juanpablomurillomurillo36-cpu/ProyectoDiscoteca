/**
 * models/Evento.js
 * ---------------------------------------------------------------------
 * Evento de la discoteca (spec 014). Tabla `evento`.
 *
 *   columna BD                 <->  propiedad API
 *   id_evento                       id
 *   codigo                          codigo          (E-XXXXXXXX, no modificable)
 *   nombre, tipo, descripcion       nombre, tipo (tematico | fiesta_privada), descripcion
 *   ubicacion                       ubicacion
 *   fecha + hora_inicio             inicio
 *   fecha_fin + hora_fin            fin
 *   capacidad_maxima                capacidadMaxima (<= aforo)
 *   imagen_url                      imagenUrl
 *   id_cliente                      cliente: { id, nombreCompleto } (fiesta privada)
 *   tematica                        tematica (copia de la ficha tecnica)
 *   estado, motivo_cancelacion      estado, motivoCancelacion
 */

const crypto = require('node:crypto');
const fechas = require('../utils/fechas');
const { AgendaEmpleado } = require('./AgendaEmpleado');
const { REGLAS_EVENTO: R } = require('../utils/constants');

class Evento {
  #id;
  #codigo;
  #nombre;
  #tipo;
  #descripcion;
  #ubicacion;
  #inicio;
  #fin;
  #capacidadMaxima;
  #imagenUrl;
  #idCliente;
  #nombreCliente;
  #tematica;
  #estado;
  #motivoCancelacion;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#codigo = d.codigo ?? Evento.nuevoCodigo();
    this.#nombre = d.nombre;
    this.#tipo = d.tipo ?? 'tematico';
    this.#descripcion = d.descripcion ?? null;
    this.#ubicacion = d.ubicacion ?? null;
    this.#inicio = AgendaEmpleado.aDate(d.inicio);
    this.#fin = AgendaEmpleado.aDate(d.fin);
    this.#capacidadMaxima = d.capacidadMaxima === null || d.capacidadMaxima === undefined ? null : Number(d.capacidadMaxima);
    this.#imagenUrl = d.imagenUrl ?? null;
    this.#idCliente = d.idCliente === null || d.idCliente === undefined ? null : Number(d.idCliente);
    this.#nombreCliente = d.nombreCliente ?? null;
    this.#tematica = d.tematica ?? null;
    this.#estado = d.estado ?? R.ESTADO.PROGRAMADO;
    this.#motivoCancelacion = d.motivoCancelacion ?? null;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'tipo', 'descripcion', 'ubicacion', 'inicio', 'fin', 'capacidadMaxima', 'imagenUrl', 'idCliente']);

  static nuevoCodigo() {
    return `E-${crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)}`;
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

  get nombre() {
    return this.#nombre;
  }

  set nombre(v) {
    this.#nombre = v;
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(v) {
    this.#tipo = v;
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(v) {
    this.#descripcion = v;
  }

  get ubicacion() {
    return this.#ubicacion;
  }

  set ubicacion(v) {
    this.#ubicacion = v;
  }

  get inicio() {
    return this.#inicio;
  }

  set inicio(v) {
    this.#inicio = AgendaEmpleado.aDate(v);
  }

  get fin() {
    return this.#fin;
  }

  set fin(v) {
    this.#fin = AgendaEmpleado.aDate(v);
  }

  get capacidadMaxima() {
    return this.#capacidadMaxima;
  }

  set capacidadMaxima(v) {
    this.#capacidadMaxima = Number(v);
  }

  get imagenUrl() {
    return this.#imagenUrl;
  }

  set imagenUrl(v) {
    this.#imagenUrl = v;
  }

  get idCliente() {
    return this.#idCliente;
  }

  set idCliente(v) {
    this.#idCliente = v === null ? null : Number(v);
  }

  get nombreCliente() {
    return this.#nombreCliente;
  }

  get estado() {
    return this.#estado;
  }

  // ---------- Dominio ----------

  /** FR-002 */
  esFiestaPrivada() {
    return this.#tipo === 'fiesta_privada';
  }

  esEditable() {
    return [R.ESTADO.SOLICITADO, R.ESTADO.PROGRAMADO, R.ESTADO.EN_CURSO].includes(this.#estado);
  }

  estaEnCurso() {
    return this.#estado === R.ESTADO.EN_CURSO;
  }

  estadosSiguientes() {
    return [...R.TRANSICIONES[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  /** RN-27 */
  cancelar(motivo) {
    this.#estado = R.ESTADO.CANCELADO;
    this.#motivoCancelacion = motivo;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  /** La tematica del evento sigue a la de su ficha tecnica (014). */
  asignarTematica(nombre) {
    this.#tematica = nombre;
  }

  /** RN-24: la franja de la ficha debe caer dentro del evento. */
  contiene(inicio, fin) {
    return AgendaEmpleado.aDate(inicio) >= this.#inicio && AgendaEmpleado.aDate(fin) <= this.#fin;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    const j = this.toJSON();
    const foto = {};
    for (const c of Evento.CAMPOS_EDITABLES) foto[c] = c === 'idCliente' ? this.#idCliente : j[c];
    foto.estado = this.#estado;
    return foto;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    const fecha = fechas.aFechaISO(fila.fecha);
    const fechaFin = fechas.aFechaISO(fila.fecha_fin) ?? fecha;
    return new Evento({
      id: fila.id_evento,
      codigo: fila.codigo,
      nombre: fila.nombre,
      tipo: fila.tipo,
      descripcion: fila.descripcion,
      ubicacion: fila.ubicacion,
      inicio: `${fecha}T${String(fila.hora_inicio ?? '00:00:00').slice(0, 8)}`,
      fin: `${fechaFin}T${String(fila.hora_fin ?? '23:59:00').slice(0, 8)}`,
      capacidadMaxima: fila.capacidad_maxima,
      imagenUrl: fila.imagen_url,
      idCliente: fila.id_cliente,
      nombreCliente: fila.nombre_cliente ?? null,
      tematica: fila.tematica,
      estado: fila.estado,
      motivoCancelacion: fila.motivo_cancelacion,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    const inicio = fechas.aFechaHoraMySQL(this.#inicio);
    const fin = fechas.aFechaHoraMySQL(this.#fin);
    return {
      codigo: this.#codigo,
      nombre: this.#nombre,
      tipo: this.#tipo,
      descripcion: this.#descripcion,
      ubicacion: this.#ubicacion,
      fecha: inicio.slice(0, 10),
      hora_inicio: inicio.slice(11),
      fecha_fin: fin.slice(0, 10),
      hora_fin: fin.slice(11),
      capacidad_maxima: this.#capacidadMaxima,
      imagen_url: this.#imagenUrl,
      id_cliente: this.#idCliente,
      tematica: this.#tematica,
      estado: this.#estado,
      motivo_cancelacion: this.#motivoCancelacion,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const corta = (d) => fechas.aFechaHoraISO(d).slice(0, 16);
    return {
      id: this.#id,
      codigo: this.#codigo,
      nombre: this.#nombre,
      tipo: this.#tipo,
      descripcion: this.#descripcion,
      ubicacion: this.#ubicacion,
      inicio: corta(this.#inicio),
      fin: corta(this.#fin),
      capacidadMaxima: this.#capacidadMaxima,
      imagenUrl: this.#imagenUrl,
      idCliente: this.#idCliente,
      cliente: this.#idCliente === null ? null : { id: this.#idCliente, nombreCompleto: this.#nombreCliente },
      tematica: this.#tematica,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      motivoCancelacion: this.#motivoCancelacion,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Evento };
