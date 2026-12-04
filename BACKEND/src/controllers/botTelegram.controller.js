/**
 * controllers/botTelegram.controller.js
 * ---------------------------------------------------------------------
 * Administracion del bot de Telegram (spec 022) -> services/botTelegram.service.js.
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const botTelegramService = require('../services/botTelegram.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class BotTelegramController {
  /** HU-149: GET /telegram/bot */
  perfil = async (req, res, next) => {
    try {
      const datos = await botTelegramService.perfil();
      return respuesta.exito(res, { mensaje: MENSAJES.BOT_TELEGRAM.PERFIL, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-149: PUT /telegram/bot */
  actualizarPerfil = async (req, res, next) => {
    try {
      const datos = await botTelegramService.actualizarPerfil(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.BOT_TELEGRAM.PERFIL_ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-150: PUT /telegram/bot/comandos */
  actualizarComandos = async (req, res, next) => {
    try {
      const datos = await botTelegramService.actualizarComandos(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.BOT_TELEGRAM.COMANDOS_ACTUALIZADOS, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-152: PATCH /telegram/bot/polling */
  cambiarPolling = async (req, res, next) => {
    try {
      const { mensaje, datos } = await botTelegramService.cambiarPolling(req.body, req.usuario);
      return respuesta.exito(res, { mensaje, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-153: POST /telegram/bot/mensajes */
  enviarPrueba = async (req, res, next) => {
    try {
      const datos = await botTelegramService.enviarPrueba(req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.BOT_TELEGRAM.MENSAJE_ENVIADO, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new BotTelegramController();
