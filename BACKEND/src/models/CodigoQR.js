/**
 * models/CodigoQR.js
 * ---------------------------------------------------------------------
 * Credencial del cliente (specs 007 y 009). Tabla `codigos_qr`.
 * El token es un identificador opaco de 32 caracteres hexadecimales: no
 * contiene datos personales (constitucion, reglas del dominio).
 */

const crypto = require('node:crypto');
const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class CodigoQR {
  #id;
  #idCliente;
  #token;
  #estado;
  #generadoEn;
  #desactivadoEn;

  constructor({ id = null, idCliente, token = CodigoQR.nuevoToken(), estado = ESTADO.ACTIVO, generadoEn = new Date(), desactivadoEn = null }) {
    this.#id = id;
    this.#idCliente = idCliente;
    this.#token = token;
    this.#estado = estado;
    this.#generadoEn = generadoEn;
    this.#desactivadoEn = desactivadoEn;
  }

  static nuevoToken() {
    return crypto.randomBytes(16).toString('hex');
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get token() {
    return this.#token;
  }

  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  /** RN-16 */
  desactivar(fecha = new Date()) {
    this.#estado = ESTADO.INACTIVO;
    this.#desactivadoEn = fecha;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new CodigoQR({
      id: fila.id_qr,
      idCliente: fila.id_cliente,
      token: fila.token,
      estado: fila.estado,
      generadoEn: fila.generado_en,
      desactivadoEn: fila.desactivado_en
    });
  }

  aFilaBaseDatos() {
    return {
      id_cliente: this.#idCliente,
      token: this.#token,
      estado: this.#estado,
      generado_en: fechas.aFechaHoraMySQL(this.#generadoEn),
      desactivado_en: this.#desactivadoEn === null ? null : fechas.aFechaHoraMySQL(this.#desactivadoEn)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idCliente: this.#idCliente,
      token: this.#token,
      // Lo que se codifica en la imagen QR (la imagen la dibuja el frontend).
      contenido: this.#token,
      estado: this.#estado,
      generadoEn: fechas.aFechaHoraISO(this.#generadoEn),
      desactivadoEn: fechas.aFechaHoraISO(this.#desactivadoEn)
    };
  }
}

module.exports = { CodigoQR };
