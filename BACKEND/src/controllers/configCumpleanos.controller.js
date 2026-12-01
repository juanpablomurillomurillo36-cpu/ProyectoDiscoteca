/**
 * controllers/configCumpleanos.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigCumpleanos (models/ConfigCumpleanos.js -> services/configCumpleanos.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configCumpleanosService = require('../services/configCumpleanos.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ConfigCumpleanosController {
  obtener = capturarAsync(async (req, res) => {
    const datos = await configCumpleanosService.obtener();
    return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.CONFIG, datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await configCumpleanosService.actualizar(req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.CONFIG_ACTUALIZADA, datos });
  });

  ejecutar = capturarAsync(async (req, res) => {
    const datos = await configCumpleanosService.procesar(new Date(), { forzar: true });
    return respuesta.exito(res, { mensaje: MENSAJES.CUMPLEANOS.PROCESADO, datos });
  });
}

module.exports = new ConfigCumpleanosController();
