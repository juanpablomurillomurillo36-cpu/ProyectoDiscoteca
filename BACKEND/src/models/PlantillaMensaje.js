/**
 * models/PlantillaMensaje.js
 * ---------------------------------------------------------------------
 * Plantilla de mensaje (spec 018, FR-007). Tabla `plantillas_mensaje`.
 * Variables {{nombre}}, {{fecha}}, {{hora}}, {{cupon}}, {{beneficio}}, {{evento}}.
 */

const fechas = require('../utils/fechas');
const { REGLAS_NOTIFICACION: R } = require('../utils/constants');
const PATRON_VARIABLE = /\{\{\s*(\w+)\s*\}\}/g;

class PlantillaMensaje {
  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'tipo', 'titulo', 'cuerpo', 'estado']);

  #id;
  #nombre;
  #tipo;
  #titulo;
  #cuerpo;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#tipo = d.tipo;
    this.#titulo = d.titulo;
    this.#cuerpo = d.cuerpo;
    this.#estado = d.estado ?? 'activo';
    this.#fechaCreacion = d.fechaCreacion ?? new Date();
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  /** Variables usadas en un texto que no estan permitidas. */
  static variablesDesconocidas(texto) {
    return [...String(texto ?? '').matchAll(PATRON_VARIABLE)].map((m) => m[1]).filter((v) => !R.VARIABLES.includes(v));
  }

  /** Reemplaza {{variable}} por su valor (las que no llegan quedan vacias). */
  static rellenar(texto, valores = {}) {
    return String(texto ?? '').replace(PATRON_VARIABLE, (_, clave) => (valores[clave] === undefined || valores[clave] === null ? '' : String(valores[clave])));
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

  get tipo() {
    return this.#tipo;
  }

  get titulo() {
    return this.#titulo;
  }

  get cuerpo() {
    return this.#cuerpo;
  }

  estaActiva() {
    return this.#estado === 'activo';
  }

  aplicarCambios(cambios) {
    if (Object.hasOwn(cambios, 'nombre')) this.#nombre = cambios.nombre;
    if (Object.hasOwn(cambios, 'tipo')) this.#tipo = cambios.tipo;
    if (Object.hasOwn(cambios, 'titulo')) this.#titulo = cambios.titulo;
    if (Object.hasOwn(cambios, 'cuerpo')) this.#cuerpo = cambios.cuerpo;
    if (Object.hasOwn(cambios, 'estado')) this.#estado = cambios.estado;
    this.#fechaActualizacion = new Date();
  }

  renderizar(valores) {
    return { titulo: PlantillaMensaje.rellenar(this.#titulo, valores), cuerpo: PlantillaMensaje.rellenar(this.#cuerpo, valores) };
  }

  duplicada(nombre) {
    return new PlantillaMensaje({ nombre, tipo: this.#tipo, titulo: this.#titulo, cuerpo: this.#cuerpo, estado: 'activo' });
  }

  aInstantanea() {
    return { nombre: this.#nombre, tipo: this.#tipo, titulo: this.#titulo, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new PlantillaMensaje({
      id: fila.id_plantilla,
      nombre: fila.nombre,
      tipo: fila.tipo,
      titulo: fila.titulo,
      cuerpo: fila.cuerpo,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      tipo: this.#tipo,
      titulo: this.#titulo,
      cuerpo: this.#cuerpo,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion),
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  toJSON() {
    const variables = [...new Set([...`${this.#titulo} ${this.#cuerpo}`.matchAll(PATRON_VARIABLE)].map((m) => m[1]))];
    return {
      id: this.#id,
      nombre: this.#nombre,
      tipo: this.#tipo,
      titulo: this.#titulo,
      cuerpo: this.#cuerpo,
      variables,
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { PlantillaMensaje };
