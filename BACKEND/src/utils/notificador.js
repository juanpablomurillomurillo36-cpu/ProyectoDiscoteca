/**
 * utils/notificador.js
 * ---------------------------------------------------------------------
 * Servicio unico de notificaciones (spec 018, FR-013, RN-38b):
 *   1. Telegram, si el destinatario tiene un vinculo activo con el bot;
 *   2. si no, correo (SMTP; sin SMTP_HOST se muestra en la consola);
 *   3. si no hay ninguno, se omite y queda registrado en `envios`.
 *
 * enviar({ para, asunto, texto }) conserva la firma de las specs 002-017,
 * asi todos los avisos del sistema (contrasenas, stock, reservas, eventos,
 * recordatorios, comprobantes...) usan Telegram sin cambiar a quien llama.
 * entregar() es el nucleo por destinatario que usan tambien las campanas.
 *
 * Un fallo al enviar NO deshace la operacion que lo origino: aqui solo se registra.
 * FR-002 / RN-37: si Telegram responde 403 (bot bloqueado) el envio queda fallido
 * y el vinculo pasa a inactivo; los siguientes avisos salen por correo.
 */

const nodemailer = require('nodemailer');
const config = require('../config/env');
const telegram = require('./telegram');
const CacheTTL = require('./CacheTTL');
const MENSAJES = require('./mensajes');
const { REGLAS_NOTIFICACION: R } = require('./constants');

const { CANAL, ESTADO_ENVIO: ESTADO } = R;

/** Vinculo activo del dueno de un correo: usuario (cualquier rol) o cliente sin cuenta. */
const SQL_CHAT_POR_CORREO = `
  SELECT v.chat_id FROM vinculos_telegram v
  WHERE v.estado = 'activo' AND (
    (v.tipo_titular = 'usuario' AND v.id_titular IN (
       SELECT u.id_usuario FROM usuarios u WHERE u.email = ?
       UNION SELECT c.id_usuario FROM clientes c WHERE c.email = ? AND c.id_usuario IS NOT NULL
       UNION SELECT e.id_usuario FROM empleados e WHERE e.email = ? AND e.id_usuario IS NOT NULL))
    OR (v.tipo_titular = 'cliente' AND v.id_titular IN (SELECT c.id_cliente FROM clientes c WHERE c.email = ?)))
  ORDER BY v.vinculado_en DESC LIMIT 1`;

class Notificador {
  #transporte = null;
  /** C5: chat_id por correo (null tambien se guarda). Se invalida al vincular, desvincular o bloquear. */
  #chats = new CacheTTL({ ttlMs: config.telegram.cacheSegundos * 1000 });

  /** Se carga tarde: database.js no debe depender de este modulo. */
  get #db() {
    return require('../config/database');
  }

  get usaSMTP() {
    return config.smtp.host !== null;
  }

  get telegramConfigurado() {
    return telegram.configurado;
  }

  #obtenerTransporte() {
    if (this.#transporte === null) {
      this.#transporte = nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.puerto,
        secure: config.smtp.puerto === 465,
        auth: config.smtp.usuario ? { user: config.smtp.usuario, pass: config.smtp.clave } : undefined
      });
    }
    return this.#transporte;
  }

  /** @returns {Promise<boolean>} true si se envio (o se mostro en consola). */
  async enviarCorreo({ para, asunto, texto }) {
    const destinatarios = (para ?? []).filter(Boolean);
    if (destinatarios.length === 0) return false;
    if (!this.usaSMTP) {
      if (!config.esPrueba) console.log(`[CORREO] Para: ${destinatarios.join(', ')} | Asunto: ${asunto}\n         ${texto}`);
      return true;
    }
    try {
      await this.#obtenerTransporte().sendMail({ from: config.smtp.remitente, to: destinatarios.join(', '), subject: asunto, text: texto });
      return true;
    } catch (error) {
      console.error('[CORREO] No se pudo enviar el correo:', error.message);
      return false;
    }
  }

  /** chat_id del vinculo activo del dueno del correo, o null. */
  async chatDeCorreo(email) {
    if (!email) return null;
    try {
      const { valor } = await this.#chats.obtener(String(email).toLowerCase(), async () => {
        const fila = await this.#db.obtenerUno(SQL_CHAT_POR_CORREO, [email, email, email, email]);
        return fila?.chat_id ?? null;
      });
      return valor;
    } catch (error) {
      console.error('[TELEGRAM] No se pudo resolver el chat:', error.message);
      return null;
    }
  }

  /** Canal que usaria enviar() para ese correo (lo registra la 015 en notificaciones_evento). */
  async canalPara(email) {
    return telegram.configurado && (await this.chatDeCorreo(email)) !== null ? CANAL.TELEGRAM : CANAL.CORREO;
  }

  /** RN-37: el usuario bloqueo el bot -> vinculo inactivo. */
  /** Los vinculos cambiaron: la cache de chats ya no es confiable. */
  invalidarChats() {
    this.#chats.invalidar();
  }

  estadisticasCache() {
    return this.#chats.estadisticas();
  }

  async desactivarChat(chatId, motivo = MENSAJES.TELEGRAM.BLOQUEADO) {
    this.invalidarChats();
    await this.#db.ejecutar("UPDATE vinculos_telegram SET estado = 'inactivo', motivo_estado = ?, desvinculado_en = NOW() WHERE chat_id = ? AND estado = 'activo'", [motivo, chatId]);
  }

  /**
   * Entrega un mensaje a un destinatario (RN-38b).
   * @param {{ chatId?, email?, titulo, cuerpo, imagenUrl?, botones?, pieCorreo? }} m
   * @returns {Promise<{ canal, destino, estado, motivo, idMensaje }>}
   */
  async entregar({ chatId = null, email = null, titulo, cuerpo, imagenUrl = null, botones = null, pieCorreo = null }) {
    let motivoTelegram = null;
    if (chatId !== null && telegram.configurado) {
      try {
        const { idMensaje } = await telegram.enviar(chatId, { titulo, cuerpo, imagenUrl, botones });
        return { canal: CANAL.TELEGRAM, destino: String(chatId), estado: ESTADO.ENVIADO, motivo: null, idMensaje };
      } catch (error) {
        // 2026-12-05: si Telegram no se puede (bot bloqueado u otro fallo), se intenta por correo.
        if (error instanceof telegram.ErrorTelegram && error.bloqueado) {
          await this.desactivarChat(chatId).catch(() => {});
          motivoTelegram = MENSAJES.TELEGRAM.BLOQUEADO;
        } else {
          motivoTelegram = MENSAJES.TELEGRAM.FALLO(error.message);
          console.error('[TELEGRAM]', motivoTelegram);
        }
      }
    }
    if (email) {
      const texto = [cuerpo, imagenUrl ? `Imagen: ${imagenUrl}` : null, pieCorreo].filter(Boolean).join('\n\n');
      const ok = await this.enviarCorreo({ para: [email], asunto: titulo, texto });
      return { canal: CANAL.CORREO, destino: email, estado: ok ? ESTADO.ENVIADO : ESTADO.FALLIDO, motivo: ok ? motivoTelegram : MENSAJES.TELEGRAM.CORREO_FALLO, idMensaje: null };
    }
    if (motivoTelegram !== null) return { canal: CANAL.TELEGRAM, destino: String(chatId), estado: ESTADO.FALLIDO, motivo: motivoTelegram, idMensaje: null };
    return { canal: null, destino: null, estado: ESTADO.OMITIDO, motivo: MENSAJES.TELEGRAM.SIN_CANAL, idMensaje: null };
  }

  /** Registra un envio (FR-002); nunca lanza. */
  /** Registra la entrega en la tabla envios (envio.service). */
  async registrar(datos) {
    return require('../services/envio.service').registrar(datos);
  }

  /**
   * FR-013: avisos del sistema. Mantiene la firma historica (lista de correos).
   * @returns {Promise<boolean>} true si al menos uno se entrego.
   */
  async enviar({ para, asunto, texto }) {
    const destinatarios = [...new Set((para ?? []).filter(Boolean))];
    if (destinatarios.length === 0) return false;
    let alguno = false;
    for (const email of destinatarios) {
      const resultado = await this.entregar({ chatId: await this.chatDeCorreo(email), email, titulo: asunto, cuerpo: texto });
      await this.registrar({ tipo: R.TIPO_ENVIO.SISTEMA, asunto, resultado });
      alguno = alguno || resultado.estado === ESTADO.ENVIADO;
    }
    return alguno;
  }
}

module.exports = new Notificador();
