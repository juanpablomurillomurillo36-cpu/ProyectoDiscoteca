/**
 * models/CategoriaEmpleado.js
 * ---------------------------------------------------------------------
 * Tipo de puesto (spec 011). Tabla `categoria_empleado`.
 *   id_categoria_empleado -> id ; estado activo | inactivo (spec: activa | inactiva)
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class CategoriaEmpleado {
  #id;
  #nombre;
  #descripcion;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;
  #totalEmpleados;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#descripcion = d.descripcion ?? null;
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
    this.#totalEmpleados = Number(d.totalEmpleados ?? 0);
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

  set nombre(v) {
    this.#nombre = v;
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

  /** RN-18 */
  estaActiva() {
    return this.#estado === ESTADO.ACTIVO;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return { nombre: this.#nombre, descripcion: this.#descripcion, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new CategoriaEmpleado({
      id: fila.id_categoria_empleado,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion,
      totalEmpleados: fila.total_empleados
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      ...this.aInstantanea(),
      activa: this.estaActiva(),
      totalEmpleados: this.#totalEmpleados,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { CategoriaEmpleado };
