/**
 * controllers/configAforo.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigAforo (models/ConfigAforo.js -> services/configAforo.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configAforoService = require('../services/configAforo.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ConfigAforoController {
  // ---------- /configuracion/aforo ----------
  obtener = async (req, res, next) => {
    try {
      const datos = await configAforoService.obtener();
      return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.AFORO, datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await configAforoService.actualizar(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.AFORO_ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ConfigAforoController();
