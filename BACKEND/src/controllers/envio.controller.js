/**
 * controllers/envio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Envio (models/Envio.js -> services/envio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const envioService = require('../services/envio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class EnvioController {
  metricas = capturarAsync(async (req, res) => {
    const datos = await envioService.metricas(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.CAMPANA.METRICAS, datos });
  });
}

module.exports = new EnvioController();
