/**
 * controllers/configCumpleanos.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigCumpleanos (models/ConfigCumpleanos.js -> services/configCumpleanos.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configCumpleanosService = require('../services/configCumpleanos.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ConfigCumpleanosController {
  obtener = async (req, res, next) => {
    try {
      const datos = await configCumpleanosService.obtener();
      return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.CONFIG, datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await configCumpleanosService.actualizar(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.CONFIG_ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  ejecutar = async (req, res, next) => {
    try {
      const datos = await configCumpleanosService.procesar(new Date(), { forzar: true });
      return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.PROCESADO, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ConfigCumpleanosController();
