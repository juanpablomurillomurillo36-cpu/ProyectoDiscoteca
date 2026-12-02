/**
 * models/CodigoVinculacion.js
 * ---------------------------------------------------------------------
 * Codigo de un solo uso del enlace para vincular Telegram (spec 018,
 * HU-132b, FR-000). Tabla `codigos_vinculacion`. Solo se guarda el hash.
 */

const fechas = require('../utils/fechas');

class CodigoVinculacion {
  #id;
  #tipoTitular;
  #idTitular;
  #codigoHash;
  #expiraEn;
  #usado;
  #fechaCreacion;

  constructor({ id = null, tipoTitular, idTitular, codigoHash, expiraEn, usado = false, fechaCreacion = new Date() }) {
    this.#id = id;
    this.#tipoTitular = tipoTitular;
    this.#idTitular = Number(idTitular);
    this.#codigoHash = codigoHash;
    this.#expiraEn = expiraEn;
    this.#usado = Boolean(usado);
    this.#fechaCreacion = fechaCreacion;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get tipoTitular() {
    return this.#tipoTitular;
  }

  get idTitular() {
    return this.#idTitular;
  }

  /** Sin usar y antes de vencer. */
  estaVigente(ahora = new Date()) {
    return !this.#usado && new Date(this.#expiraEn) >= ahora;
  }

  marcarUsado() {
    this.#usado = true;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new CodigoVinculacion({
      id: fila.id_codigo,
      tipoTitular: fila.tipo_titular,
      idTitular: fila.id_titular,
      codigoHash: fila.codigo_hash,
      expiraEn: fila.expira_en,
      usado: Number(fila.usado) === 1,
      fechaCreacion: fila.fecha_creacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo_titular: this.#tipoTitular,
      id_titular: this.#idTitular,
      codigo_hash: this.#codigoHash,
      expira_en: fechas.aFechaHoraMySQL(this.#expiraEn),
      usado: this.#usado ? 1 : 0,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion)
    };
  }
}

module.exports = { CodigoVinculacion };
