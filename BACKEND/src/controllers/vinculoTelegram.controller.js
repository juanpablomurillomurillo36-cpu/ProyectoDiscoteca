/**
 * controllers/vinculoTelegram.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad VinculoTelegram (models/VinculoTelegram.js -> services/vinculoTelegram.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const vinculoTelegramService = require('../services/vinculoTelegram.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class VinculoTelegramController {
  /** spec 021: GET /telegram/estado (en vivo, con cache) */
  estado = async (req, res, next) => {
    try {
      const { datos, cache } = await vinculoTelegramService.estado({ fresco: String(req.query.fresco) === 'true' });
      return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.ESTADO_BOT, datos, meta: { cache } });
    } catch (error) {
      return next(error);
    }
  };

  /** 022 HU-151: GET /telegram/vinculos (Administrador) */
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await vinculoTelegramService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('vinculos de Telegram'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  /** 022 HU-151: PATCH /telegram/vinculos/:id/estado */
  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await vinculoTelegramService.cambiarEstado(req.params.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.BOT_TELEGRAM.VINCULO_DESVINCULADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  miVinculo = async (req, res, next) => {
    try {
      const datos = await vinculoTelegramService.miVinculo(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.ESTADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  desvincular = async (req, res, next) => {
    try {
      const datos = await vinculoTelegramService.desvincular(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.DESVINCULADO, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new VinculoTelegramController();
