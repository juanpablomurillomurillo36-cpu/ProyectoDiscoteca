/**
 * models/TokenRecuperacion.js
 * ---------------------------------------------------------------------
 * Enlace de recuperacion de contrasena (spec 003, HU-16 / HU-17).
 * Tabla `tokens_recuperacion`. Solo se guarda el hash del token.
 *
 *   columna BD        <->  propiedad
 *   id_token               id
 *   id_usuario             idUsuario
 *   token_hash             tokenHash
 *   expira_en              expiraEn
 *   usado                  usado (0/1 -> boolean)
 *   fecha_creacion         fechaCreacion
 */

const fechas = require('../utils/fechas');

class TokenRecuperacion {
  #id;
  #idUsuario;
  #tokenHash;
  #expiraEn;
  #usado;
  #fechaCreacion;

  constructor({ id = null, idUsuario, tokenHash, expiraEn, usado = false, fechaCreacion = new Date() }) {
    this.#id = id;
    this.#idUsuario = idUsuario;
    this.#tokenHash = tokenHash;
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

  get idUsuario() {
    return this.#idUsuario;
  }

  /** FR-006: el enlace sirve una sola vez y solo antes de vencer. */
  estaVigente(ahora = new Date()) {
    return !this.#usado && new Date(this.#expiraEn) > ahora;
  }

  marcarUsado() {
    this.#usado = true;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new TokenRecuperacion({
      id: fila.id_token,
      idUsuario: fila.id_usuario,
      tokenHash: fila.token_hash,
      expiraEn: fila.expira_en,
      usado: Number(fila.usado) === 1,
      fechaCreacion: fila.fecha_creacion
    });
  }

  aFilaBaseDatos() {
    return {
      id_usuario: this.#idUsuario,
      token_hash: this.#tokenHash,
      expira_en: fechas.aFechaHoraMySQL(this.#expiraEn),
      usado: this.#usado ? 1 : 0,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion)
    };
  }
}

module.exports = { TokenRecuperacion };
