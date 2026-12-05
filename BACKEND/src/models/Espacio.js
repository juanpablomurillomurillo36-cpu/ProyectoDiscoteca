/**
 * models/Espacio.js
 * ---------------------------------------------------------------------
 * Mesa o sala VIP reservable (spec 013, FR-001). Tabla `espacios`.
 * precioReserva (2026-12-05): valor de reservar el espacio; se muestra junto al consumo minimo.
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Espacio {
  #id;
  #nombre;
  #tipo;
  #zona;
  #capacidad;
  #consumoMinimo;
  #precioReserva;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#tipo = d.tipo;
    this.#zona = d.zona ?? null;
    this.#capacidad = Number(d.capacidad);
    this.#consumoMinimo = Number(d.consumoMinimo ?? 0);
    this.#precioReserva = Number(d.precioReserva ?? 0);
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'tipo', 'zona', 'capacidad', 'consumoMinimo', 'precioReserva']);

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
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

  get zona() {
    return this.#zona;
  }

  set zona(v) {
    this.#zona = v;
  }

  get capacidad() {
    return this.#capacidad;
  }

  set capacidad(v) {
    this.#capacidad = Number(v);
  }

  get consumoMinimo() {
    return this.#consumoMinimo;
  }

  set consumoMinimo(v) {
    this.#consumoMinimo = Number(v);
  }

  get precioReserva() {
    return this.#precioReserva;
  }

  set precioReserva(v) {
    this.#precioReserva = Number(v);
  }

  get estado() {
    return this.#estado;
  }

  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  /** RN-21 */
  admite(personas) {
    return Number(personas) >= 1 && Number(personas) <= this.#capacidad;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return { nombre: this.#nombre, tipo: this.#tipo, zona: this.#zona, capacidad: this.#capacidad, consumoMinimo: this.#consumoMinimo, precioReserva: this.#precioReserva, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Espacio({
      id: fila.id_espacio,
      nombre: fila.nombre,
      tipo: fila.tipo,
      zona: fila.zona,
      capacidad: fila.capacidad,
      consumoMinimo: fila.consumo_minimo,
      precioReserva: fila.precio_reserva,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      tipo: this.#tipo,
      zona: this.#zona,
      capacidad: this.#capacidad,
      consumo_minimo: this.#consumoMinimo.toFixed(2),
      precio_reserva: this.#precioReserva.toFixed(2),
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      ...this.aInstantanea(),
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Espacio };
