/**
 * models/Bitacora.js
 * ---------------------------------------------------------------------
 * Registro de auditoria (RNF-SEG-07, FR-014). Tabla `bitacora`.
 * Guarda quien, cuando, que accion y los valores anterior y nuevo.
 */

const fechas = require('../utils/fechas');
function leerJSON(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string') {
    try {
      return JSON.parse(valor);
    } catch {
      return valor;
    }
  }
  return valor; // mysql2 ya entrega las columnas JSON como objeto
}

class Bitacora {
  #id;
  #idUsuario;
  #fechaHora;
  #modulo;
  #accion;
  #entidad;
  #idEntidad;
  #valorAnterior;
  #valorNuevo;

  constructor(id = null, idUsuario, fechaHora, modulo, accion, entidad, idEntidad = null, valorAnterior = null, valorNuevo = null) {
    this.#id = id;
    this.#idUsuario = idUsuario;
    this.#fechaHora = fechaHora ?? new Date();
    this.#modulo = modulo;
    this.#accion = accion;
    this.#entidad = entidad;
    this.#idEntidad = idEntidad;
    this.#valorAnterior = valorAnterior;
    this.#valorNuevo = valorNuevo;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idUsuario() {
    return this.#idUsuario;
  }

  get accion() {
    return this.#accion;
  }

  get valorAnterior() {
    return this.#valorAnterior;
  }

  get valorNuevo() {
    return this.#valorNuevo;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Bitacora(
      fila.id_bitacora,
      fila.id_usuario,
      fila.fecha_hora,
      fila.modulo,
      fila.accion,
      fila.entidad,
      fila.id_entidad,
      leerJSON(fila.valor_anterior),
      leerJSON(fila.valor_nuevo)
    );
  }

  aFilaBaseDatos() {
    return {
      id_usuario: this.#idUsuario,
      fecha_hora: fechas.aFechaHoraMySQL(this.#fechaHora),
      modulo: this.#modulo,
      accion: this.#accion,
      entidad: this.#entidad,
      id_entidad: this.#idEntidad,
      valor_anterior: this.#valorAnterior === null ? null : JSON.stringify(this.#valorAnterior),
      valor_nuevo: this.#valorNuevo === null ? null : JSON.stringify(this.#valorNuevo)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idUsuario: this.#idUsuario,
      fechaHora: fechas.aFechaHoraISO(this.#fechaHora),
      modulo: this.#modulo,
      accion: this.#accion,
      entidad: this.#entidad,
      idEntidad: this.#idEntidad,
      valorAnterior: this.#valorAnterior,
      valorNuevo: this.#valorNuevo
    };
  }
}

module.exports = { Bitacora };
