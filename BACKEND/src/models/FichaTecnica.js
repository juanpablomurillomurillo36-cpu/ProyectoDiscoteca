/**
 * models/FichaTecnica.js
 * ---------------------------------------------------------------------
 * Planificacion del evento (spec 014). Tablas `ficha_tecnica` y `ficha_servicio`.
 *
 *   columna BD                <->  propiedad API
 *   id_ficha_tecnica               id
 *   id_evento                      evento: { id, nombre, codigo }
 *   id_tematica / tematica         tematica: { id, nombre }
 *   franja_inicio / franja_fin     franjaInicio / franjaFin (franja_horaria = copia legible)
 *   cantidad_invitados             cantidadInvitados
 *   observaciones, estado          observaciones, estado
 *   ficha_servicio                 servicios: [{ idServicio, servicio, cantidad, registrado }]
 */

const fechas = require('../utils/fechas');
const { AgendaEmpleado } = require('./AgendaEmpleado');
const { REGLAS_EVENTO } = require('../utils/constants');

const R = REGLAS_EVENTO.FICHA;

class FichaTecnica {
  #id;
  #idEvento;
  #evento;
  #idTematica;
  #nombreTematica;
  #franjaInicio;
  #franjaFin;
  #cantidadInvitados;
  #observaciones;
  #estado;
  #servicios;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idEvento = Number(d.idEvento);
    this.#evento = d.evento ?? null;
    this.#idTematica = d.idTematica === null || d.idTematica === undefined ? null : Number(d.idTematica);
    this.#nombreTematica = d.nombreTematica ?? null;
    this.#franjaInicio = AgendaEmpleado.aDate(d.franjaInicio);
    this.#franjaFin = AgendaEmpleado.aDate(d.franjaFin);
    this.#cantidadInvitados = Number(d.cantidadInvitados ?? 0);
    this.#observaciones = d.observaciones ?? null;
    this.#estado = d.estado ?? 'pendiente';
    this.#servicios = d.servicios ?? [];
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get idEvento() {
    return this.#idEvento;
  }

  get franjaInicio() {
    return this.#franjaInicio;
  }

  get franjaFin() {
    return this.#franjaFin;
  }

  get cantidadInvitados() {
    return this.#cantidadInvitados;
  }

  set cantidadInvitados(v) {
    this.#cantidadInvitados = Number(v);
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

  get servicios() {
    return this.#servicios.map((s) => ({ ...s }));
  }

  asignarTematica(id, nombre) {
    this.#idTematica = id;
    this.#nombreTematica = nombre;
  }

  definirFranja(inicio, fin) {
    this.#franjaInicio = AgendaEmpleado.aDate(inicio);
    this.#franjaFin = AgendaEmpleado.aDate(fin);
  }

  asignarServicios(servicios) {
    this.#servicios = servicios.map((s) => ({ ...s }));
    return this;
  }

  /** RN-25 */
  esEditable() {
    return R.EDITABLES.includes(this.#estado);
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  /** FR-015 / RN-25: servicios aun sin registrar. */
  serviciosPendientes() {
    return this.#servicios.filter((s) => !s.registrado);
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  /** "21:00 - 03:00" para la columna franja_horaria. */
  franjaLegible() {
    return `${fechas.aFechaHoraMySQL(this.#franjaInicio).slice(11, 16)} - ${fechas.aFechaHoraMySQL(this.#franjaFin).slice(11, 16)}`;
  }

  aInstantanea() {
    const j = this.toJSON();
    return {
      idTematica: this.#idTematica,
      franjaInicio: j.franjaInicio,
      franjaFin: j.franjaFin,
      cantidadInvitados: this.#cantidadInvitados,
      estado: this.#estado,
      servicios: this.#servicios.map((s) => ({ idServicio: s.idServicio, cantidad: s.cantidad }))
    };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new FichaTecnica({
      id: fila.id_ficha_tecnica,
      idEvento: fila.id_evento,
      evento: fila.nombre_evento ? { id: fila.id_evento, nombre: fila.nombre_evento, codigo: fila.codigo_evento } : null,
      idTematica: fila.id_tematica,
      nombreTematica: fila.tematica,
      franjaInicio: fila.franja_inicio,
      franjaFin: fila.franja_fin,
      cantidadInvitados: fila.cantidad_invitados,
      observaciones: fila.observaciones,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      id_evento: this.#idEvento,
      id_tematica: this.#idTematica,
      tematica: this.#nombreTematica,
      franja_inicio: fechas.aFechaHoraMySQL(this.#franjaInicio),
      franja_fin: fechas.aFechaHoraMySQL(this.#franjaFin),
      franja_horaria: this.franjaLegible(),
      cantidad_invitados: this.#cantidadInvitados,
      observaciones: this.#observaciones,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const corta = (d) => fechas.aFechaHoraISO(d).slice(0, 16);
    return {
      id: this.#id,
      evento: this.#evento ?? { id: this.#idEvento },
      tematica: { id: this.#idTematica, nombre: this.#nombreTematica },
      franjaInicio: corta(this.#franjaInicio),
      franjaFin: corta(this.#franjaFin),
      franjaHoraria: this.franjaLegible(),
      cantidadInvitados: this.#cantidadInvitados,
      observaciones: this.#observaciones,
      estado: this.#estado,
      servicios: this.#servicios.map((s) => ({ ...s })),
      serviciosPendientes: this.serviciosPendientes().length,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { FichaTecnica };
