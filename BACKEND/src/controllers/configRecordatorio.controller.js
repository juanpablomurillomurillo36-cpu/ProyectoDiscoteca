/**
 * controllers/configRecordatorio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigRecordatorio (models/ConfigRecordatorio.js -> services/configRecordatorio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configRecordatorioService = require('../services/configRecordatorio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ConfigRecordatorioController {
  obtener = capturarAsync(async (req, res) => {
    const datos = await configRecordatorioService.obtener();
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.RECORDATORIOS, datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await configRecordatorioService.actualizar(req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.RECORDATORIOS_ACTUALIZADOS, datos });
  });
}

module.exports = new ConfigRecordatorioController();
