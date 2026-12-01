/**
 * models/CategoriaCliente.js
 * ---------------------------------------------------------------------
 * Categoria de clientes (spec 007). Tabla `categoria_cliente`.
 *   id_categoria_cliente -> id ; estado activo | inactivo (spec: activa | inactiva)
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class CategoriaCliente {
  #id;
  #nombre;
  #descripcion;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;
  #totalClientes;

  constructor({ id = null, nombre, descripcion = null, estado = ESTADO.ACTIVO, fechaCreacion = null, fechaActualizacion = null, totalClientes = 0 } = {}) {
    this.#id = id;
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
    this.#totalClientes = Number(totalClientes) || 0;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = valor;
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(valor) {
    this.#descripcion = valor;
  }

  get estado() {
    return this.#estado;
  }

  /** RN-12: a una categoria inactiva no se asignan clientes. */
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
    return new CategoriaCliente({
      id: fila.id_categoria_cliente,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion,
      totalClientes: fila.total_clientes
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
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      estado: this.#estado,
      activa: this.estaActiva(),
      totalClientes: this.#totalClientes,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { CategoriaCliente };
