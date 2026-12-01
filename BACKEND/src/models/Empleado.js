/**
 * models/Empleado.js
 * ---------------------------------------------------------------------
 * Persona del equipo (spec 011). Tabla `empleados`.
 *
 *   columna BD                   <->  propiedad API
 *   id_empleado                       id
 *   primer_nombre ... segundo_apellido  (spec: nombre, apellido) + nombreCompleto
 *   tipo_documento, documento         tipoDocumento, numeroDocumento (unico)
 *   fecha_nacimiento                  fechaNacimiento (mayor de edad)
 *   telefono, email, direccion        telefono, correo, direccion
 *   id_categoria_empleado             categoria: { id, nombre }
 *   fecha_ingreso                     fechaIngreso
 *   id_usuario                        usuario: { id, nombreUsuario } (FR-006)
 *   acepta_datos                      aceptaDatos (RNF-PRI-01)
 *   estado                            estado (RN-18)
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');
const CAMPOS = [
  'tipoDocumento',
  'numeroDocumento',
  'primerNombre',
  'segundoNombre',
  'primerApellido',
  'segundoApellido',
  'fechaNacimiento',
  'telefono',
  'correo',
  'direccion',
  'idCategoria',
  'fechaIngreso'
];

class Empleado {
  #datos;
  #id;
  #idUsuario;
  #nombreUsuario;
  #nombreCategoria;
  #aceptaDatos;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    // Datos personales y laborales editables, encapsulados en un objeto privado.
    this.#datos = {};
    for (const campo of CAMPOS) this.#datos[campo] = d[campo] ?? null;
    if (this.#datos.idCategoria !== null) this.#datos.idCategoria = Number(this.#datos.idCategoria);
    this.#datos.tipoDocumento = this.#datos.tipoDocumento ?? 'CC';
    this.#idUsuario = d.idUsuario ?? null;
    this.#nombreUsuario = d.nombreUsuario ?? null;
    this.#nombreCategoria = d.nombreCategoria ?? null;
    this.#aceptaDatos = Boolean(d.aceptaDatos);
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static CAMPOS_EDITABLES = Object.freeze([...CAMPOS]);

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  /** Lectura de un campo editable (fechas normalizadas a AAAA-MM-DD). */
  obtener(campo) {
    const valor = this.#datos[campo];
    return campo === 'fechaNacimiento' || campo === 'fechaIngreso' ? fechas.aFechaISO(valor) : valor;
  }

  /** Escritura controlada: solo campos editables. */
  asignar(campo, valor) {
    if (!CAMPOS.includes(campo)) throw new Error(`Campo no editable: ${campo}`);
    this.#datos[campo] = campo === 'idCategoria' ? Number(valor) : valor;
  }

  get correo() {
    return this.#datos.correo;
  }

  get idCategoria() {
    return this.#datos.idCategoria;
  }

  get idUsuario() {
    return this.#idUsuario;
  }

  set idUsuario(v) {
    this.#idUsuario = v;
  }

  get nombreCompleto() {
    const d = this.#datos;
    return [d.primerNombre, d.segundoNombre, d.primerApellido, d.segundoApellido].filter(Boolean).join(' ');
  }

  get estado() {
    return this.#estado;
  }

  /** RN-18: un empleado inactivo no se programa en la agenda. */
  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    const foto = {};
    for (const campo of CAMPOS) foto[campo] = this.obtener(campo);
    foto.estado = this.#estado;
    return foto;
  }

  aResumen() {
    return { id: this.#id, nombreCompleto: this.nombreCompleto, categoria: this.#nombreCategoria, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Empleado({
      id: fila.id_empleado,
      tipoDocumento: fila.tipo_documento,
      numeroDocumento: fila.documento,
      primerNombre: fila.primer_nombre,
      segundoNombre: fila.segundo_nombre,
      primerApellido: fila.primer_apellido,
      segundoApellido: fila.segundo_apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      telefono: fila.telefono,
      correo: fila.email,
      direccion: fila.direccion,
      idCategoria: fila.id_categoria_empleado,
      fechaIngreso: fila.fecha_ingreso,
      idUsuario: fila.id_usuario,
      nombreUsuario: fila.nombre_usuario ?? null,
      nombreCategoria: fila.nombre_categoria ?? null,
      aceptaDatos: Number(fila.acepta_datos) === 1,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo_documento: this.obtener('tipoDocumento'),
      documento: this.obtener('numeroDocumento'),
      primer_nombre: this.obtener('primerNombre'),
      segundo_nombre: this.obtener('segundoNombre'),
      primer_apellido: this.obtener('primerApellido'),
      segundo_apellido: this.obtener('segundoApellido'),
      fecha_nacimiento: this.obtener('fechaNacimiento'),
      telefono: this.obtener('telefono'),
      email: this.obtener('correo'),
      direccion: this.obtener('direccion'),
      id_categoria_empleado: this.obtener('idCategoria'),
      fecha_ingreso: this.obtener('fechaIngreso'),
      id_usuario: this.#idUsuario,
      acepta_datos: this.#aceptaDatos ? 1 : 0,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const json = { id: this.#id };
    for (const campo of CAMPOS.filter((c) => c !== 'idCategoria')) json[campo] = this.obtener(campo);
    return {
      ...json,
      nombreCompleto: this.nombreCompleto,
      categoria: { id: this.#datos.idCategoria, nombre: this.#nombreCategoria },
      usuario: this.#idUsuario === null ? null : { id: this.#idUsuario, nombreUsuario: this.#nombreUsuario },
      aceptaDatos: this.#aceptaDatos,
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Empleado };
