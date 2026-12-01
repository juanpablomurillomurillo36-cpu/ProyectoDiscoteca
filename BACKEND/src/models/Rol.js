/**
 * models/Rol.js
 * ---------------------------------------------------------------------
 * Entidad Rol (spec 001). Tabla `roles`.
 *
 *   columna BD             <->  propiedad API
 *   id_rol                      id
 *   nombre_rol                  nombre
 *   descripcion                 descripcion
 *   estado                      estado
 *   es_base                     esBase        (RN-01 / RN-04)
 *   fecha_creacion              fechaCreacion
 *   fecha_actualizacion         fechaActualizacion
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Rol {
  #id;
  #nombre;
  #descripcion;
  #estado;
  #esBase;
  #fechaCreacion;
  #fechaActualizacion;
  #permisos; // lista de Permiso, o null si no se cargaron
  #totalPermisos;
  #totalUsuarios;

  constructor(
    id = null,
    nombre,
    descripcion = null,
    estado = ESTADO.ACTIVO,
    esBase = false,
    fechaCreacion = null,
    fechaActualizacion = null
  ) {
    this.#id = id;
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#estado = estado;
    this.#esBase = Boolean(esBase);
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
    this.#permisos = null;
    this.#totalPermisos = 0;
    this.#totalUsuarios = 0;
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

  /** Solo lectura: los roles base se definen en los datos semilla. */
  get esBase() {
    return this.#esBase;
  }

  get fechaCreacion() {
    return fechas.aFechaHoraISO(this.#fechaCreacion);
  }

  get fechaActualizacion() {
    return fechas.aFechaHoraISO(this.#fechaActualizacion);
  }

  get permisos() {
    return this.#permisos === null ? null : [...this.#permisos];
  }

  get totalPermisos() {
    return this.#permisos !== null ? this.#permisos.length : this.#totalPermisos;
  }

  set totalPermisos(valor) {
    this.#totalPermisos = Number(valor) || 0;
  }

  get totalUsuarios() {
    return this.#totalUsuarios;
  }

  set totalUsuarios(valor) {
    this.#totalUsuarios = Number(valor) || 0;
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

  /** Marca la fecha de la ultima modificacion (FR-002). */
  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  asignarPermisos(listaPermisos) {
    this.#permisos = [...listaPermisos];
    return this;
  }

  idsPermisos() {
    return (this.#permisos ?? []).map((permiso) => permiso.id);
  }

  /** Foto del rol para la bitacora (valor anterior / nuevo). */
  aInstantanea() {
    return {
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      estado: this.#estado,
      permisos: this.#permisos === null ? undefined : this.#permisos.map((p) => p.nombre)
    };
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    const rol = new Rol(
      fila.id_rol,
      fila.nombre_rol,
      fila.descripcion,
      fila.estado,
      Number(fila.es_base) === 1,
      fila.fecha_creacion,
      fila.fecha_actualizacion
    );
    if (fila.total_permisos !== undefined) rol.totalPermisos = fila.total_permisos;
    if (fila.total_usuarios !== undefined) rol.totalUsuarios = fila.total_usuarios;
    return rol;
  }

  static desdeJSON(datos = {}) {
    return new Rol(
      datos.id ?? null,
      datos.nombre,
      datos.descripcion ?? null,
      datos.estado ?? ESTADO.ACTIVO,
      false,
      datos.fechaCreacion ?? null,
      null
    );
  }

  aFilaBaseDatos() {
    return {
      nombre_rol: this.#nombre,
      descripcion: this.#descripcion,
      estado: this.#estado,
      es_base: this.#esBase ? 1 : 0,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const json = {
      id: this.#id,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      estado: this.#estado,
      activo: this.estaActivo(),
      esBase: this.#esBase,
      fechaCreacion: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion,
      totalPermisos: this.totalPermisos,
      totalUsuarios: this.#totalUsuarios
    };
    if (this.#permisos !== null) {
      json.permisos = this.#permisos.map((permiso) => permiso.toJSON());
    }
    return json;
  }
}

module.exports = { Rol };
