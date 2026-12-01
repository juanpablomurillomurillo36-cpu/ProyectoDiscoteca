/**
 * models/SuscripcionCliente.js
 * ---------------------------------------------------------------------
 * Preferencia de un cliente por tipo de notificacion (spec 018, HU-132,
 * FR-012). Tabla `suscripciones_cliente`, llave (id_cliente, tipo).
 *   origen: telegram | correo | perfil (por donde se dio la baja o el alta)
 */

const fechas = require('../utils/fechas');

class SuscripcionCliente {
  #idCliente;
  #tipo;
  #suscrito;
  #origen;
  #fechaActualizacion;

  constructor({ idCliente, tipo, suscrito, origen, fechaActualizacion = new Date() }) {
    this.#idCliente = idCliente;
    this.#tipo = tipo;
    this.#suscrito = Boolean(suscrito);
    this.#origen = origen;
    this.#fechaActualizacion = fechaActualizacion;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get tipo() {
    return this.#tipo;
  }

  get suscrito() {
    return this.#suscrito;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new SuscripcionCliente({
      idCliente: fila.id_cliente,
      tipo: fila.tipo,
      suscrito: Number(fila.suscrito) === 1,
      origen: fila.origen,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      id_cliente: this.#idCliente,
      tipo: this.#tipo,
      suscrito: this.#suscrito ? 1 : 0,
      origen: this.#origen,
      fecha_actualizacion: fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }
}

module.exports = { SuscripcionCliente };
