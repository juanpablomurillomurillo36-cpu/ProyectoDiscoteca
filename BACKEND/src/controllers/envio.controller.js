/**
 * controllers/envio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Envio (models/Envio.js -> services/envio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const envioService = require('../services/envio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class EnvioController {
  /** 022 HU-154: GET /telegram/envios */
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await envioService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('envios'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  metricas = async (req, res, next) => {
    try {
      const datos = await envioService.metricas(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.CAMPANA.METRICAS, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new EnvioController();
