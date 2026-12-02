/**
 * models/VinculoTelegram.js
 * ---------------------------------------------------------------------
 * Chat de Telegram vinculado (spec 018, FR-000). Tabla `vinculos_telegram`.
 * RNF-SEG-08: chat_id es un dato personal; toJSON() lo muestra solo
 * enmascarado (lo ve el titular en su perfil).
 */

const fechas = require('../utils/fechas');

class VinculoTelegram {
  #id;
  #tipoTitular;
  #idTitular;
  #chatId;
  #usuarioTelegram;
  #estado;
  #motivoEstado;
  #vinculadoEn;
  #desvinculadoEn;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#tipoTitular = d.tipoTitular;
    this.#idTitular = Number(d.idTitular);
    this.#chatId = d.chatId === null || d.chatId === undefined ? null : String(d.chatId);
    this.#usuarioTelegram = d.usuarioTelegram ?? null;
    this.#estado = d.estado ?? 'activo';
    this.#motivoEstado = d.motivoEstado ?? null;
    this.#vinculadoEn = d.vinculadoEn ?? new Date();
    this.#desvinculadoEn = d.desvinculadoEn ?? null;
  }

  get id() {
    return this.#id;
  }

  get tipoTitular() {
    return this.#tipoTitular;
  }

  get idTitular() {
    return this.#idTitular;
  }

  get chatId() {
    return this.#chatId;
  }

  estaActivo() {
    return this.#estado === 'activo';
  }

  /** El vinculo queda inactivo con su razon (desvinculado o reemplazado). */
  desvincular(motivo, fecha = new Date()) {
    this.#estado = 'inactivo';
    this.#motivoEstado = motivo;
    this.#desvinculadoEn = fecha;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new VinculoTelegram({
      id: fila.id_vinculo,
      tipoTitular: fila.tipo_titular,
      idTitular: fila.id_titular,
      chatId: fila.chat_id,
      usuarioTelegram: fila.usuario_telegram,
      estado: fila.estado,
      motivoEstado: fila.motivo_estado,
      vinculadoEn: fila.vinculado_en,
      desvinculadoEn: fila.desvinculado_en
    });
  }

  aFilaBaseDatos() {
    return {
      tipo_titular: this.#tipoTitular,
      id_titular: this.#idTitular,
      chat_id: this.#chatId,
      usuario_telegram: this.#usuarioTelegram,
      estado: this.#estado,
      motivo_estado: this.#motivoEstado,
      vinculado_en: fechas.aFechaHoraMySQL(this.#vinculadoEn),
      desvinculado_en: this.#desvinculadoEn === null ? null : fechas.aFechaHoraMySQL(this.#desvinculadoEn)
    };
  }

  toJSON() {
    return {
      vinculado: this.estaActivo(),
      usuarioTelegram: this.#usuarioTelegram,
      chat: this.#chatId ? `***${this.#chatId.slice(-4)}` : null,
      estado: this.#estado,
      motivo: this.#motivoEstado,
      vinculadoEn: fechas.aFechaHoraISO(this.#vinculadoEn),
      desvinculadoEn: fechas.aFechaHoraISO(this.#desvinculadoEn)
    };
  }
}

module.exports = { VinculoTelegram };
