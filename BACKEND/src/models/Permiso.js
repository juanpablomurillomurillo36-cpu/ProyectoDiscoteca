/**
 * models/Permiso.js
 * ---------------------------------------------------------------------
 * Entidad Permiso (spec 001). Tabla `permisos`.
 * Nombre con formato modulo.accion (p. ej. ventas.crear); el modulo se
 * deriva del nombre (plan 001, decision D3).
 *
 *   columna BD        <->  propiedad API
 *   id_permiso             id
 *   nombre_permiso         nombre
 *   descripcion            descripcion
 *   modulo                 modulo
 *   estado                 estado
 *   fecha_creacion         fechaCreacion
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Permiso {
  #id;
  #nombre;
  #descripcion;
  #modulo;
  #estado;
  #fechaCreacion;
  #asignado; // solo en la matriz de un rol (HU-07); null en los demas casos

  constructor(id = null, nombre, descripcion = null, modulo = null, estado = ESTADO.ACTIVO, fechaCreacion = null) {
    this.#id = id;
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#modulo = modulo ?? Permiso.moduloDe(nombre);
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
    this.#asignado = null;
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
    this.#modulo = Permiso.moduloDe(valor);
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(valor) {
    this.#descripcion = valor;
  }

  /** Solo lectura: siempre se deriva del nombre. */
  get modulo() {
    return this.#modulo;
  }

  get estado() {
    return this.#estado;
  }

  get fechaCreacion() {
    return fechas.aFechaHoraISO(this.#fechaCreacion);
  }

  get asignado() {
    return this.#asignado;
  }

  set asignado(valor) {
    this.#asignado = valor === null ? null : Boolean(valor);
  }

  // ---------- Comportamiento de dominio ----------

  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  activar() {
    this.#estado = ESTADO.ACTIVO;
  }

  inactivar() {
    this.#estado = ESTADO.INACTIVO;
  }

  /** "ventas.crear" -> "ventas" */
  static moduloDe(nombre) {
    if (typeof nombre !== 'string' || !nombre.includes('.')) return null;
    return nombre.split('.')[0];
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    const permiso = new Permiso(
      fila.id_permiso,
      fila.nombre_permiso,
      fila.descripcion,
      fila.modulo,
      fila.estado,
      fila.fecha_creacion
    );
    if (fila.asignado !== undefined) {
      permiso.asignado = Number(fila.asignado) === 1;
    }
    return permiso;
  }

  static desdeJSON(datos = {}) {
    return new Permiso(
      datos.id ?? null,
      datos.nombre,
      datos.descripcion ?? null,
      null,
      datos.estado ?? ESTADO.ACTIVO,
      datos.fechaCreacion ?? null
    );
  }

  aFilaBaseDatos() {
    return {
      nombre_permiso: this.#nombre,
      descripcion: this.#descripcion,
      modulo: this.#modulo,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date())
    };
  }

  /** Version corta para listas dentro de un rol. */
  aResumen() {
    return { id: this.#id, nombre: this.#nombre, modulo: this.#modulo };
  }

  toJSON() {
    const json = {
      id: this.#id,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      modulo: this.#modulo,
      estado: this.#estado,
      activo: this.estaActivo(),
      fechaCreacion: this.fechaCreacion
    };
    if (this.#asignado !== null) {
      json.asignado = this.#asignado;
    }
    return json;
  }
}

module.exports = { Permiso };
