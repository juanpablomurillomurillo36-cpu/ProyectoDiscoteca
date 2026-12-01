/**
 * utils/telegram.js
 * ---------------------------------------------------------------------
 * Cliente minimo de la Telegram Bot API (spec 018) con `fetch` nativo:
 * sendMessage, sendPhoto, getUpdates, answerCallbackQuery.
 *
 *  - RNF-SEG-08: el token solo vive aqui (de TELEGRAM_BOT_TOKEN); nunca se
 *    devuelve en respuestas ni se escribe en la bitacora o en los logs.
 *  - Error 429: espera `retry_after` y reintenta (caso limite de la spec).
 *  - Error 403 (bot bloqueado) -> ErrorTelegram con `bloqueado = true`.
 *  - C5 / spec 021: cada llamada tiene timeout (TELEGRAM_TIMEOUT_MS) y aError() traduce
 *    los fallos a 502 (respuesta de error), 503 (sin configurar o inalcanzable) y 504 (timeout).
 *  - En pruebas el token se ignora: las pruebas inyectan un transporte simulado
 *    con usarTransporte(fn) y nunca se llama a Telegram.
 */

const config = require('../config/env');
const AppError = require('./AppError');
const { REGLAS_NOTIFICACION: R } = require('./constants');

class ErrorTelegram extends Error {
  /** codigo: error_code de Telegram (0 = sin configurar, -1 = red, -2 = timeout, -3 = respuesta invalida). */
  constructor(codigo, descripcion, retryAfter = null) {
    super(descripcion || `Error ${codigo} de Telegram`);
    this.name = 'ErrorTelegram';
    this.codigo = codigo;
    this.retryAfter = retryAfter;
  }

  static SIN_CONFIGURAR = 0;
  static RED = -1;
  static TIEMPO_AGOTADO = -2;
  static RESPUESTA_INVALIDA = -3;

  /** 403: el usuario bloqueo el bot o el chat ya no existe. */
  get bloqueado() {
    return this.codigo === 403;
  }
}

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

class ClienteTelegram {
  #token;
  #usuarioBot;
  #transporte = null;

  constructor() {
    this.#token = config.esPrueba ? null : config.telegram.token;
    this.#usuarioBot = config.telegram.usuarioBot;
  }

  get configurado() {
    return Boolean(this.#token) || this.#transporte !== null;
  }

  get usuarioBot() {
    return this.#usuarioBot;
  }

  /** Enlace profundo t.me/<bot>?start=<codigo> (FR-000). */
  enlaceInicio(codigo) {
    return `https://t.me/${this.#usuarioBot}?start=${codigo}`;
  }

  /** Solo pruebas: fn(metodo, parametros) -> resultado | lanza ErrorTelegram. null restaura. */
  usarTransporte(funcion) {
    this.#transporte = funcion;
  }

  async #transportar(metodo, parametros) {
    if (this.#transporte !== null) return this.#transporte(metodo, parametros);
    let respuesta;
    try {
      respuesta = await fetch(`https://api.telegram.org/bot${this.#token}/${metodo}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parametros),
        // getUpdates espera hasta `timeout` s por diseno: se suma al limite.
        signal: AbortSignal.timeout((parametros.timeout ?? 0) * 1000 + config.telegram.timeoutMs)
      });
    } catch (error) {
      if (error?.name === 'TimeoutError' || error?.name === 'AbortError') throw new ErrorTelegram(ErrorTelegram.TIEMPO_AGOTADO, `Telegram no respondio en ${config.telegram.timeoutMs} ms`);
      throw new ErrorTelegram(ErrorTelegram.RED, `No se pudo conectar con Telegram: ${error?.cause?.code ?? error.message}`);
    }
    const cuerpo = await respuesta.json().catch(() => null);
    if (cuerpo === null || typeof cuerpo !== 'object') throw new ErrorTelegram(ErrorTelegram.RESPUESTA_INVALIDA, `Respuesta invalida de Telegram (HTTP ${respuesta.status})`);
    if (!cuerpo.ok) throw new ErrorTelegram(cuerpo.error_code ?? respuesta.status, cuerpo.description, cuerpo.parameters?.retry_after ?? null);
    return cuerpo.result;
  }

  /** Llama un metodo; ante 429 espera retry_after y reintenta (maximo R.MAX_REINTENTOS_429). */
  async llamar(metodo, parametros = {}) {
    if (!this.configurado) throw new ErrorTelegram(ErrorTelegram.SIN_CONFIGURAR, 'El bot de Telegram no esta configurado');
    for (let intento = 0; ; intento += 1) {
      try {
        return await this.#transportar(metodo, parametros);
      } catch (error) {
        const reintentable = error instanceof ErrorTelegram && error.codigo === 429 && intento < R.MAX_REINTENTOS_429;
        if (!reintentable) throw error;
        await esperar(Number(error.retryAfter ?? 1) * 1000);
      }
    }
  }

  /**
   * C5: traduce un fallo de la API externa al codigo HTTP del sobre de error.
   *   503 sin configurar, red caida o token rechazado (401/404: el bot no existe)
   *   504 timeout
   *   502 cualquier otra respuesta de error o invalida (5xx, 400, 429 agotado...)
   */
  static aError(error) {
    if (error instanceof AppError) return error;
    const detalles = [{ campo: 'telegram', mensaje: String(error?.message ?? error).slice(0, 200) }];
    if (!(error instanceof ErrorTelegram)) return AppError.apiExternaError('Error inesperado con la API de Telegram', detalles);
    if (error.codigo === ErrorTelegram.TIEMPO_AGOTADO) return AppError.apiExternaTiempoAgotado('La API de Telegram no respondio a tiempo', detalles);
    if ([ErrorTelegram.SIN_CONFIGURAR, ErrorTelegram.RED, 401, 404].includes(error.codigo)) return AppError.apiExternaNoDisponible('La API de Telegram no esta disponible', detalles);
    return AppError.apiExternaError('La API de Telegram respondio con un error', detalles);
  }

  static escaparHTML(texto) {
    return String(texto ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }

  /** Titulo en negrita + cuerpo, escapados para parse_mode=HTML y recortados al limite. */
  static componer(titulo, cuerpo, limite = R.MAX_TEXTO) {
    const texto = [titulo ? `<b>${ClienteTelegram.escaparHTML(titulo)}</b>` : null, ClienteTelegram.escaparHTML(cuerpo)].filter(Boolean).join('\n\n');
    return texto.length <= limite ? texto : `${texto.slice(0, limite - 1)}…`;
  }

  /**
   * Envia texto o foto con leyenda. botones: [[{ text, callback_data | url }]].
   * @returns {Promise<{ idMensaje: number }>}
   */
  async enviar(chatId, { titulo = null, cuerpo = '', imagenUrl = null, botones = null }) {
    const marcado = botones ? { reply_markup: { inline_keyboard: botones } } : {};
    const resultado = imagenUrl
      ? await this.llamar('sendPhoto', { chat_id: chatId, photo: imagenUrl, caption: ClienteTelegram.componer(titulo, cuerpo, R.MAX_LEYENDA), parse_mode: 'HTML', ...marcado })
      : await this.llamar('sendMessage', { chat_id: chatId, text: ClienteTelegram.componer(titulo, cuerpo), parse_mode: 'HTML', ...marcado });
    return { idMensaje: resultado?.message_id ?? null };
  }

  obtenerActualizaciones(offset, timeout = 25) {
    return this.llamar('getUpdates', { offset, timeout, allowed_updates: ['message', 'callback_query', 'my_chat_member'] });
  }

  responderCallback(idCallback, texto) {
    return this.llamar('answerCallbackQuery', { callback_query_id: idCallback, text: texto });
  }
}

const telegram = new ClienteTelegram();
telegram.ErrorTelegram = ErrorTelegram;
telegram.ClienteTelegram = ClienteTelegram;

module.exports = telegram;
