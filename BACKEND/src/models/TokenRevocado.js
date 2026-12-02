/**
 * models/TokenRevocado.js
 * ---------------------------------------------------------------------
 * JWT revocado al cerrar sesion (spec 003, HU-18, FR-008).
 * Tabla `tokens_revocados`: la llave es el jti del token.
 */

const fechas = require('../utils/fechas');

class TokenRevocado {
  #jti;
  #idUsuario;
  #expiraEn;
  #fechaRevocacion;

  constructor({ jti, idUsuario, expiraEn, fechaRevocacion = new Date() }) {
    this.#jti = jti;
    this.#idUsuario = idUsuario;
    this.#expiraEn = expiraEn;
    this.#fechaRevocacion = fechaRevocacion;
  }

  get jti() {
    return this.#jti;
  }

  get idUsuario() {
    return this.#idUsuario;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new TokenRevocado({ jti: fila.jti, idUsuario: fila.id_usuario, expiraEn: fila.expira_en, fechaRevocacion: fila.fecha_revocacion });
  }

  aFilaBaseDatos() {
    return {
      jti: this.#jti,
      id_usuario: this.#idUsuario,
      expira_en: fechas.aFechaHoraMySQL(this.#expiraEn),
      fecha_revocacion: fechas.aFechaHoraMySQL(this.#fechaRevocacion)
    };
  }
}

module.exports = { TokenRevocado };
