/**
 * models/IntentoFallido.js
 * ---------------------------------------------------------------------
 * Intento de ingreso denegado en la puerta (spec 009). Tabla `intentos_fallidos`.
 * Se registra fuera de la transaccion del ingreso para que quede guardado
 * aunque la peticion termine en error.
 */

const fechas = require('../utils/fechas');

class IntentoFallido {
  #id;
  #tokenLeido;
  #idCliente;
  #motivo;
  #metodo;
  #puerta;
  #tipoDispositivo;
  #nocheOperacion;
  #idUsuario;
  #fechaHora;

  constructor({ id = null, tokenLeido = null, idCliente = null, motivo, metodo, puerta = null, tipoDispositivo = null, nocheOperacion, idUsuario = null, fechaHora = new Date() }) {
    this.#id = id;
    this.#tokenLeido = tokenLeido;
    this.#idCliente = idCliente;
    this.#motivo = motivo;
    this.#metodo = metodo;
    this.#puerta = puerta;
    this.#tipoDispositivo = tipoDispositivo;
    this.#nocheOperacion = nocheOperacion;
    this.#idUsuario = idUsuario;
    this.#fechaHora = fechaHora;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get motivo() {
    return this.#motivo;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new IntentoFallido({
      id: fila.id_intento,
      tokenLeido: fila.token_leido,
      idCliente: fila.id_cliente,
      motivo: fila.motivo,
      metodo: fila.metodo,
      puerta: fila.puerta,
      tipoDispositivo: fila.tipo_dispositivo,
      nocheOperacion: fechas.aFechaISO(fila.noche_operacion),
      idUsuario: fila.id_usuario,
      fechaHora: fila.fecha_hora
    });
  }

  toJSON() {
    return {
      id: this.#id,
      tokenLeido: this.#tokenLeido,
      idCliente: this.#idCliente,
      motivo: this.#motivo,
      metodo: this.#metodo,
      puerta: this.#puerta,
      tipoDispositivo: this.#tipoDispositivo,
      nocheOperacion: this.#nocheOperacion,
      idUsuario: this.#idUsuario,
      fechaHora: fechas.aFechaHoraISO(this.#fechaHora)
    };
  }

  aFilaBaseDatos() {
    return {
      token_leido: this.#tokenLeido,
      id_cliente: this.#idCliente,
      motivo: this.#motivo,
      metodo: this.#metodo,
      puerta: this.#puerta,
      tipo_dispositivo: this.#tipoDispositivo,
      noche_operacion: this.#nocheOperacion,
      id_usuario: this.#idUsuario,
      fecha_hora: fechas.aFechaHoraMySQL(this.#fechaHora)
    };
  }
}

module.exports = { IntentoFallido };
