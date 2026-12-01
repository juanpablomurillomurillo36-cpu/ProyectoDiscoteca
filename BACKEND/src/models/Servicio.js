/**
 * models/Servicio.js
 * ---------------------------------------------------------------------
 * Servicio ofrecido (spec 010). Tabla `servicios`.
 *   id_servicio -> id ; imagen_url -> imagenUrl ; categoria: alquiler_espacio | servicio_adicional
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Servicio {
  #id;
  #nombre;
  #descripcion;
  #categoria;
  #precio;
  #imagenUrl;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#descripcion = d.descripcion ?? null;
    this.#categoria = d.categoria;
    this.#precio = Number(d.precio);
    this.#imagenUrl = d.imagenUrl ?? null;
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'descripcion', 'categoria', 'precio', 'imagenUrl']);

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

  get categoria() {
    return this.#categoria;
  }

  set categoria(v) {
    this.#categoria = v;
  }

  get precio() {
    return this.#precio;
  }

  set precio(v) {
    this.#precio = Number(v);
  }

  get imagenUrl() {
    return this.#imagenUrl;
  }

  set imagenUrl(v) {
    this.#imagenUrl = v;
  }

  get estado() {
    return this.#estado;
  }

  /** RN-17: un servicio inactivo no se ofrece en reservas, fichas, agenda ni ventas nuevas. */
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
    return { nombre: this.#nombre, descripcion: this.#descripcion, categoria: this.#categoria, precio: this.#precio, imagenUrl: this.#imagenUrl, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Servicio({
      id: fila.id_servicio,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      categoria: fila.categoria,
      precio: fila.precio,
      imagenUrl: fila.imagen_url,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      categoria: this.#categoria,
      precio: this.#precio.toFixed(2),
      imagen_url: this.#imagenUrl,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      ...this.aInstantanea(),
      imagenes: this.#imagenUrl ? [this.#imagenUrl] : [],
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Servicio };
