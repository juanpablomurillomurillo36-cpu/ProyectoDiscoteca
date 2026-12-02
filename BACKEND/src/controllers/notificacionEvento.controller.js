/**
 * controllers/notificacionEvento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad NotificacionEvento (models/NotificacionEvento.js -> services/notificacionEvento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const notificacionEventoService = require('../services/notificacionEvento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class NotificacionEventoController {
  listar = capturarAsync(async (req, res) => {
    const datos = await notificacionEventoService.listarDeActividad(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.NOTIFICACIONES, datos });
  });
}

module.exports = new NotificacionEventoController();
