/**
 * models/AgendaEvento.js
 * ---------------------------------------------------------------------
 * Actividad de la agenda de un evento (spec 015). Tabla `agenda_eventos`.
 *
 *   columna BD             <->  propiedad API
 *   id_agenda_evento            id
 *   id_evento                   evento: { id, nombre }
 *   titulo, tipo, descripcion, ubicacion
 *   fecha + hora                inicio
 *   hora_fin                    fin  (al dia siguiente si hora_fin <= hora)
 *   estado                      estado (programada = pendiente de la spec)
 *   id_usuario_actualiza        idUsuarioActualiza
 *   id_usuario_crea             idUsuarioCrea (2026-12-05)
 * Empleados asignados = filas de agenda_empleado con id_agenda_evento (FR-006).
 */

const fechas = require('../utils/fechas');
const { AgendaEmpleado } = require('./AgendaEmpleado');
const { REGLAS_AGENDA_EVENTO: R } = require('../utils/constants');

class AgendaEvento {
  #id;
  #idEvento;
  #nombreEvento;
  #titulo;
  #tipo;
  #descripcion;
  #ubicacion;
  #inicio;
  #fin;
  #estado;
  #idUsuarioActualiza;
  #idUsuarioCrea;
  #empleados;
  #servicios;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idEvento = Number(d.idEvento);
    this.#nombreEvento = d.nombreEvento ?? null;
    this.#titulo = d.titulo;
    this.#tipo = d.tipo ?? 'otro';
    this.#descripcion = d.descripcion ?? null;
    this.#ubicacion = d.ubicacion ?? null;
    this.#inicio = AgendaEmpleado.aDate(d.inicio);
    this.#fin = AgendaEmpleado.aDate(d.fin);
    this.#estado = d.estado ?? 'programada';
    this.#idUsuarioActualiza = d.idUsuarioActualiza ?? null;
    this.#idUsuarioCrea = d.idUsuarioCrea ?? null;
    this.#empleados = d.empleados ?? [];
    this.#servicios = d.servicios ?? [];
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static CAMPOS_EDITABLES = Object.freeze(['titulo', 'tipo', 'descripcion', 'ubicacion', 'inicio', 'fin']);

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get idEvento() {
    return this.#idEvento;
  }

  get titulo() {
    return this.#titulo;
  }

  set titulo(v) {
    this.#titulo = v;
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

  get estado() {
    return this.#estado;
  }

  get empleados() {
    return this.#empleados.map((e) => ({ ...e }));
  }

  get servicios() {
    return this.#servicios.map((s) => ({ ...s }));
  }

  asignar(empleados, servicios) {
    this.#empleados = empleados.map((e) => ({ ...e }));
    this.#servicios = servicios.map((s) => ({ ...s }));
    return this;
  }

  esEditable() {
    return R.EDITABLES.includes(this.#estado);
  }

  /** RN-29 */
  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  get idUsuarioCrea() {
    return this.#idUsuarioCrea;
  }

  marcarActualizado(idUsuario, fecha = new Date()) {
    this.#idUsuarioActualiza = idUsuario;
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    const j = this.toJSON();
    return { titulo: this.#titulo, tipo: this.#tipo, inicio: j.inicio, fin: j.fin, ubicacion: this.#ubicacion, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    const fecha = fechas.aFechaISO(fila.fecha);
    const hora = String(fila.hora).slice(0, 8);
    const horaFin = String(fila.hora_fin ?? fila.hora).slice(0, 8);
    const fechaFin = horaFin <= hora ? fechas.sumarDias(fecha, 1) : fecha;
    return new AgendaEvento({
      id: fila.id_agenda_evento,
      idEvento: fila.id_evento,
      nombreEvento: fila.nombre_evento ?? null,
      titulo: fila.titulo,
      tipo: fila.tipo,
      descripcion: fila.descripcion,
      ubicacion: fila.ubicacion,
      inicio: `${fecha}T${hora}`,
      fin: `${fechaFin}T${horaFin}`,
      estado: fila.estado,
      idUsuarioActualiza: fila.id_usuario_actualiza,
      idUsuarioCrea: fila.id_usuario_crea,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    const inicio = fechas.aFechaHoraMySQL(this.#inicio);
    const fin = fechas.aFechaHoraMySQL(this.#fin);
    return {
      id_evento: this.#idEvento,
      titulo: this.#titulo,
      tipo: this.#tipo,
      descripcion: this.#descripcion,
      ubicacion: this.#ubicacion,
      fecha: inicio.slice(0, 10),
      hora: inicio.slice(11),
      hora_fin: fin.slice(11),
      estado: this.#estado,
      id_usuario_actualiza: this.#idUsuarioActualiza,
      id_usuario_crea: this.#idUsuarioCrea,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const corta = (d) => fechas.aFechaHoraISO(d).slice(0, 16);
    return {
      id: this.#id,
      evento: { id: this.#idEvento, nombre: this.#nombreEvento },
      titulo: this.#titulo,
      tipo: this.#tipo,
      descripcion: this.#descripcion,
      ubicacion: this.#ubicacion,
      inicio: corta(this.#inicio),
      fin: corta(this.#fin),
      estado: this.#estado,
      empleados: this.empleados,
      servicios: this.servicios,
      idUsuarioActualiza: this.#idUsuarioActualiza,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { AgendaEvento };
