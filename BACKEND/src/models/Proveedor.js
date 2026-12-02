/**
 * models/Proveedor.js
 * ---------------------------------------------------------------------
 * Entidad Proveedor (spec 004). Tabla `proveedores`.
 *
 *   columna BD           <->  propiedad API
 *   id_proveedor              id
 *   tipo_documento            tipoDocumento   (NIT, CC, CE)
 *   nit                       numeroDocumento (unico)
 *   nombre                    razonSocial
 *   direccion                 direccion
 *   nombre_contacto           nombreContacto
 *   telefono                  telefono
 *   email                     correo
 *   tipo_producto             tipoProducto
 *   estado                    estado          (activo, inactivo, suspendido)
 *   fecha_creacion            fechaCreacion
 *   fecha_actualizacion       fechaActualizacion
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Proveedor {
  #id;
  #tipoDocumento;
  #numeroDocumento;
  #razonSocial;
  #direccion;
  #nombreContacto;
  #telefono;
  #correo;
  #tipoProducto;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;
  #documentos;
  #historial;

  constructor({
    id = null,
    tipoDocumento = 'NIT',
    numeroDocumento,
    razonSocial,
    direccion = null,
    nombreContacto = null,
    telefono = null,
    correo = null,
    tipoProducto = null,
    estado = ESTADO.ACTIVO,
    fechaCreacion = null,
    fechaActualizacion = null
  } = {}) {
    this.#id = id;
    this.#tipoDocumento = tipoDocumento;
    this.#numeroDocumento = numeroDocumento;
    this.#razonSocial = razonSocial;
    this.#direccion = direccion;
    this.#nombreContacto = nombreContacto;
    this.#telefono = telefono;
    this.#correo = correo;
    this.#tipoProducto = tipoProducto;
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
    this.#documentos = null;
    this.#historial = null;
  }

  /** Campos que el usuario puede modificar (HU-22). */
  static CAMPOS_EDITABLES = Object.freeze([
    'tipoDocumento',
    'numeroDocumento',
    'razonSocial',
    'direccion',
    'nombreContacto',
    'telefono',
    'correo',
    'tipoProducto'
  ]);

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get tipoDocumento() {
    return this.#tipoDocumento;
  }

  set tipoDocumento(valor) {
    this.#tipoDocumento = valor;
  }

  get numeroDocumento() {
    return this.#numeroDocumento;
  }

  set numeroDocumento(valor) {
    this.#numeroDocumento = valor;
  }

  get razonSocial() {
    return this.#razonSocial;
  }

  set razonSocial(valor) {
    this.#razonSocial = valor;
  }

  get direccion() {
    return this.#direccion;
  }

  set direccion(valor) {
    this.#direccion = valor;
  }

  get nombreContacto() {
    return this.#nombreContacto;
  }

  set nombreContacto(valor) {
    this.#nombreContacto = valor;
  }

  get telefono() {
    return this.#telefono;
  }

  set telefono(valor) {
    this.#telefono = valor;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = valor;
  }

  get tipoProducto() {
    return this.#tipoProducto;
  }

  set tipoProducto(valor) {
    this.#tipoProducto = valor;
  }

  get estado() {
    return this.#estado;
  }

  get fechaCreacion() {
    return fechas.aFechaHoraISO(this.#fechaCreacion);
  }

  get fechaActualizacion() {
    return fechas.aFechaHoraISO(this.#fechaActualizacion);
  }

  // ---------- Comportamiento de dominio ----------

  /** RN-07: solo un proveedor activo recibe compras nuevas. */
  puedeRecibirCompras() {
    return this.#estado === ESTADO.ACTIVO;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  asignarDocumentos(documentos) {
    this.#documentos = [...documentos];
    return this;
  }

  asignarHistorial(historial) {
    this.#historial = [...historial];
    return this;
  }

  aInstantanea() {
    const foto = {};
    for (const campo of Proveedor.CAMPOS_EDITABLES) foto[campo] = this[campo];
    foto.estado = this.#estado;
    return foto;
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    return new Proveedor({
      id: fila.id_proveedor,
      tipoDocumento: fila.tipo_documento,
      numeroDocumento: fila.nit,
      razonSocial: fila.nombre,
      direccion: fila.direccion,
      nombreContacto: fila.nombre_contacto,
      telefono: fila.telefono,
      correo: fila.email,
      tipoProducto: fila.tipo_producto,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  static desdeJSON(datos = {}) {
    return new Proveedor({ ...datos, id: null, estado: ESTADO.ACTIVO, fechaCreacion: new Date() });
  }

  aFilaBaseDatos() {
    return {
      tipo_documento: this.#tipoDocumento,
      nit: this.#numeroDocumento,
      nombre: this.#razonSocial,
      direccion: this.#direccion,
      nombre_contacto: this.#nombreContacto,
      telefono: this.#telefono,
      email: this.#correo,
      tipo_producto: this.#tipoProducto,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const json = {
      id: this.#id,
      ...this.aInstantanea(),
      puedeRecibirCompras: this.puedeRecibirCompras(),
      fechaCreacion: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion
    };
    if (this.#documentos !== null) json.documentos = this.#documentos.map((d) => d.toJSON());
    if (this.#historial !== null) json.historial = this.#historial.map((h) => h.toJSON());
    return json;
  }
}

module.exports = { Proveedor };
