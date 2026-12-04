/**
 * controllers/configRecordatorio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigRecordatorio (models/ConfigRecordatorio.js -> services/configRecordatorio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configRecordatorioService = require('../services/configRecordatorio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ConfigRecordatorioController {
  obtener = async (req, res, next) => {
    try {
      const datos = await configRecordatorioService.obtener();
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.RECORDATORIOS, datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await configRecordatorioService.actualizar(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.RECORDATORIOS_ACTUALIZADOS, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ConfigRecordatorioController();
