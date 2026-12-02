/**
 * controllers/adjuntoVip.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AdjuntoVip (models/AdjuntoVip.js -> services/adjuntoVip.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const adjuntoVipService = require('../services/adjuntoVip.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class AdjuntoVipController {
  agregar = capturarAsync(async (req, res) => {
    const adjunto = await adjuntoVipService.agregar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE_VIP.ADJUNTO, datos: adjunto });
  });
}

module.exports = new AdjuntoVipController();
