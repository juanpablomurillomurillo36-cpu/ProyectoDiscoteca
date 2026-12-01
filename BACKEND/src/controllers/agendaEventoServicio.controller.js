/**
 * controllers/agendaEventoServicio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AgendaEventoServicio (models/AgendaEventoServicio.js -> services/agendaEventoServicio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const agendaEventoServicioService = require('../services/agendaEventoServicio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class AgendaEventoServicioController {
  /** GET /agenda-eventos/:id/servicios (solo lectura) */
  listar = capturarAsync(async (req, res) => {
    const datos = await agendaEventoServicioService.listarDeActividad(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('servicios de la actividad'), datos });
  });
}

module.exports = new AgendaEventoServicioController();
