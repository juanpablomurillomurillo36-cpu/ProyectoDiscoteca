/**
 * models/Envio.js
 * ---------------------------------------------------------------------
 * Mensaje individual (spec 018, FR-002, FR-006). Tabla `envios`.
 * El destino de Telegram (chat_id) se enmascara en la API (RNF-SEG-08).
 */

const fechas = require('../utils/fechas');

class Envio {
  #id;
  #idCampana;
  #tipo;
  #idCliente;
  #nombreCliente;
  #destino;
  #canal;
  #idMensajeTelegram;
  #estado;
  #motivo;
  #asunto;
  #fecha;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idCampana = d.idCampana ?? null;
    this.#tipo = d.tipo;
    this.#idCliente = d.idCliente ?? null;
    this.#nombreCliente = d.nombreCliente ?? null;
    this.#destino = d.destino ?? null;
    this.#canal = d.canal ?? null;
    this.#idMensajeTelegram = d.idMensajeTelegram ?? null;
    this.#estado = d.estado;
    this.#motivo = d.motivo ?? null;
    this.#asunto = d.asunto ?? null;
    this.#fecha = d.fecha ?? new Date();
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get estado() {
    return this.#estado;
  }

  get canal() {
    return this.#canal;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Envio({
      id: fila.id_envio,
      idCampana: fila.id_campana,
      tipo: fila.tipo,
      idCliente: fila.id_cliente,
      nombreCliente: fila.nombre_cliente ?? null,
      destino: fila.destino,
      canal: fila.canal,
      idMensajeTelegram: fila.id_mensaje_telegram,
      estado: fila.estado,
      motivo: fila.motivo,
      asunto: fila.asunto,
      fecha: fila.fecha
    });
  }

  /** Crea el envio a partir del resultado de utils/notificador.entregar(). */
  static desdeResultado({ idCampana = null, tipo, idCliente = null, asunto = null, resultado }) {
    return new Envio({
      idCampana,
      tipo,
      idCliente,
      destino: resultado.destino,
      canal: resultado.canal,
      idMensajeTelegram: resultado.idMensaje ?? null,
      estado: resultado.estado,
      motivo: resultado.motivo ?? null,
      asunto
    });
  }

  aFilaBaseDatos() {
    return {
      id_campana: this.#idCampana,
      tipo: this.#tipo,
      id_cliente: this.#idCliente,
      destino: this.#destino,
      canal: this.#canal,
      id_mensaje_telegram: this.#idMensajeTelegram,
      estado: this.#estado,
      motivo: this.#motivo === null ? null : String(this.#motivo).slice(0, 200),
      asunto: this.#asunto === null ? null : String(this.#asunto).slice(0, 160),
      fecha: fechas.aFechaHoraMySQL(this.#fecha)
    };
  }

  toJSON() {
    const destino = this.#canal === 'telegram' && this.#destino ? `chat ***${String(this.#destino).slice(-4)}` : this.#destino;
    return {
      id: this.#id,
      idCampana: this.#idCampana,
      tipo: this.#tipo,
      cliente: this.#idCliente === null ? null : { id: this.#idCliente, nombreCompleto: this.#nombreCliente },
      destino,
      canal: this.#canal,
      idMensajeTelegram: this.#idMensajeTelegram === null ? null : Number(this.#idMensajeTelegram),
      estado: this.#estado,
      motivo: this.#motivo,
      asunto: this.#asunto,
      fecha: fechas.aFechaHoraISO(this.#fecha)
    };
  }
}

module.exports = { Envio };
