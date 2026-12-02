/**
 * models/AgendaEmpleado.js
 * ---------------------------------------------------------------------
 * Turno o actividad (spec 012). Tabla `agenda_empleado`.
 *
 *   columna BD                <->  propiedad API
 *   id_agenda_empleado             id
 *   id_empleados                   empleado: { id, nombreCompleto }
 *   id_servicios                   servicio: { id, nombre } | null
 *   id_evento / id_agenda_evento   idEvento / idAgendaEvento (specs 014 y 015)
 *   fecha + hora_inicio            inicio  ("AAAA-MM-DDTHH:mm")
 *   (fecha | fecha+1) + hora_fin   fin     (si hora_fin <= hora_inicio termina el dia siguiente)
 *   titulo, descripcion            titulo, descripcion
 *   estado                         estado  (programada = pendiente de la spec)
 */

const fechas = require('../utils/fechas');
const { REGLAS_AGENDA: R } = require('../utils/constants');
const HORA = 60 * 60 * 1000;

function aDate(texto) {
  if (texto instanceof Date) return texto;
  const [f, h] = String(texto).replace(' ', 'T').split('T');
  const [a, m, d] = f.split('-').map(Number);
  const [hh, mm, ss] = (h ?? '00:00').split(':').map(Number);
  return new Date(a, m - 1, d, hh, mm, ss || 0);
}

class AgendaEmpleado {
  #id;
  #idEmpleado;
  #nombreEmpleado;
  #idServicio;
  #nombreServicio;
  #idEvento;
  #idAgendaEvento;
  #inicio; // Date
  #fin; // Date
  #titulo;
  #descripcion;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idEmpleado = Number(d.idEmpleado);
    this.#nombreEmpleado = d.nombreEmpleado ?? null;
    this.#idServicio = d.idServicio === undefined || d.idServicio === null ? null : Number(d.idServicio);
    this.#nombreServicio = d.nombreServicio ?? null;
    this.#idEvento = d.idEvento ?? null;
    this.#idAgendaEvento = d.idAgendaEvento ?? null;
    this.#inicio = d.inicio instanceof Date ? d.inicio : aDate(d.inicio);
    this.#fin = d.fin instanceof Date ? d.fin : aDate(d.fin);
    this.#titulo = d.titulo ?? null;
    this.#descripcion = d.descripcion ?? null;
    this.#estado = d.estado ?? R.ESTADO.PROGRAMADA;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static aDate = aDate;

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get idEmpleado() {
    return this.#idEmpleado;
  }

  get idServicio() {
    return this.#idServicio;
  }

  set idServicio(v) {
    this.#idServicio = v === null ? null : Number(v);
  }

  get inicio() {
    return this.#inicio;
  }

  get fin() {
    return this.#fin;
  }

  get titulo() {
    return this.#titulo;
  }

  set titulo(v) {
    this.#titulo = v;
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(v) {
    this.#descripcion = v;
  }

  get estado() {
    return this.#estado;
  }

  /** Cambia el horario (las validaciones las hace horarioValido). */
  reprogramar(inicio, fin) {
    this.#inicio = inicio instanceof Date ? inicio : aDate(inicio);
    this.#fin = fin instanceof Date ? fin : aDate(fin);
  }

  /** RN-19: fin posterior al inicio y maximo 24 h. Devuelve el mensaje del error o null. */
  static errorDeHorario(inicio, fin) {
    const a = inicio instanceof Date ? inicio : aDate(inicio);
    const b = fin instanceof Date ? fin : aDate(fin);
    if (b <= a) return 'FIN_ANTES';
    if (b - a > R.DURACION_MAXIMA_HORAS * HORA) return 'DURACION';
    return null;
  }

  horasProgramadas() {
    return Math.round(((this.#fin - this.#inicio) / HORA) * 100) / 100;
  }

  esEditable() {
    return this.#estado === R.ESTADO.PROGRAMADA;
  }

  /** FR-006: programada -> completada | cancelada. */
  puedePasarA(estado) {
    return this.#estado === R.ESTADO.PROGRAMADA && estado !== R.ESTADO.PROGRAMADA;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    const j = this.toJSON();
    return { idEmpleado: this.#idEmpleado, idServicio: this.#idServicio, inicio: j.inicio, fin: j.fin, titulo: this.#titulo, descripcion: this.#descripcion, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    const fecha = fechas.aFechaISO(fila.fecha);
    const horaInicio = String(fila.hora_inicio).slice(0, 8);
    const horaFin = String(fila.hora_fin ?? fila.hora_inicio).slice(0, 8);
    const fechaFin = horaFin <= horaInicio ? fechas.sumarDias(fecha, 1) : fecha;
    return new AgendaEmpleado({
      id: fila.id_agenda_empleado,
      idEmpleado: fila.id_empleados,
      nombreEmpleado: fila.nombre_empleado ?? null,
      idServicio: fila.id_servicios,
      nombreServicio: fila.nombre_servicio ?? null,
      idEvento: fila.id_evento,
      idAgendaEvento: fila.id_agenda_evento,
      inicio: `${fecha}T${horaInicio}`,
      fin: `${fechaFin}T${horaFin}`,
      titulo: fila.titulo,
      descripcion: fila.descripcion,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    const inicio = fechas.aFechaHoraMySQL(this.#inicio);
    const fin = fechas.aFechaHoraMySQL(this.#fin);
    return {
      id_empleados: this.#idEmpleado,
      id_servicios: this.#idServicio,
      id_evento: this.#idEvento,
      id_agenda_evento: this.#idAgendaEvento,
      fecha: inicio.slice(0, 10),
      hora_inicio: inicio.slice(11),
      hora_fin: fin.slice(11),
      titulo: this.#titulo,
      descripcion: this.#descripcion,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const corta = (d) => fechas.aFechaHoraISO(d).slice(0, 16);
    return {
      id: this.#id,
      empleado: { id: this.#idEmpleado, nombreCompleto: this.#nombreEmpleado },
      servicio: this.#idServicio === null ? null : { id: this.#idServicio, nombre: this.#nombreServicio },
      idEvento: this.#idEvento,
      idAgendaEvento: this.#idAgendaEvento,
      titulo: this.#titulo,
      descripcion: this.#descripcion,
      inicio: corta(this.#inicio),
      fin: corta(this.#fin),
      horas: this.horasProgramadas(),
      cruzaMedianoche: fechas.aFechaISO(this.#inicio) !== fechas.aFechaISO(this.#fin),
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { AgendaEmpleado };
