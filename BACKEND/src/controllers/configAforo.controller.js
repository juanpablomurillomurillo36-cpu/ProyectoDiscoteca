/**
 * controllers/configAforo.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigAforo (models/ConfigAforo.js -> services/configAforo.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configAforoService = require('../services/configAforo.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ConfigAforoController {
  // ---------- /configuracion/aforo ----------
  obtener = capturarAsync(async (req, res) => {
    const datos = await configAforoService.obtener();
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.AFORO, datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await configAforoService.actualizar(req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.AFORO_ACTUALIZADO, datos });
  });
}

module.exports = new ConfigAforoController();
