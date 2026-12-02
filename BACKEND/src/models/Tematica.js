/**
 * models/Tematica.js
 * ---------------------------------------------------------------------
 * Catalogo de tematicas (spec 014, FR-010/FR-011). Tabla `tematicas`.
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Tematica {
  #id;
  #nombre;
  #estado;
  #fechaCreacion;

  constructor({ id = null, nombre, estado = ESTADO.ACTIVO, fechaCreacion = new Date() }) {
    this.#id = id;
    this.#nombre = nombre;
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get nombre() {
    return this.#nombre;
  }

  estaActiva() {
    return this.#estado === ESTADO.ACTIVO;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Tematica({ id: fila.id_tematica, nombre: fila.nombre, estado: fila.estado, fechaCreacion: fila.fecha_creacion });
  }

  aFilaBaseDatos() {
    return { nombre: this.#nombre, estado: this.#estado, fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion) };
  }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, estado: this.#estado, fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion) };
  }
}

module.exports = { Tematica };
