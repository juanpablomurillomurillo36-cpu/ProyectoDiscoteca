/**
 * controllers/eventoServicio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad EventoServicio (models/EventoServicio.js -> services/eventoServicio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const eventoServicioService = require('../services/eventoServicio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class EventoServicioController {
  serviciosFiesta = capturarAsync(async (req, res) => {
    const datos = await eventoServicioService.cambiarDeFiesta(req.usuario, req.idsValidados.id, req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.SERVICIOS, datos });
  });
}

module.exports = new EventoServicioController();
