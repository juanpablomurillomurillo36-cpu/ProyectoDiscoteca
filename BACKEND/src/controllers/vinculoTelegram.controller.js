/**
 * controllers/vinculoTelegram.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad VinculoTelegram (models/VinculoTelegram.js -> services/vinculoTelegram.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const vinculoTelegramService = require('../services/vinculoTelegram.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class VinculoTelegramController {
  /** spec 021: GET /telegram/estado (en vivo, con cache) */
  estado = capturarAsync(async (req, res) => {
    const { datos, cache } = await vinculoTelegramService.estado({ fresco: String(req.query.fresco) === 'true' });
    return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.ESTADO_BOT, datos, meta: { cache } });
  });

  miVinculo = capturarAsync(async (req, res) => {
    const datos = await vinculoTelegramService.miVinculo(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.ESTADO, datos });
  });

  desvincular = capturarAsync(async (req, res) => {
    const datos = await vinculoTelegramService.desvincular(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.TELEGRAM.DESVINCULADO, datos });
  });
}

module.exports = new VinculoTelegramController();
