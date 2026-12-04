/**
 * controllers/eventoServicio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad EventoServicio (models/EventoServicio.js -> services/eventoServicio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const eventoServicioService = require('../services/eventoServicio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class EventoServicioController {
  serviciosFiesta = async (req, res, next) => {
    try {
      const datos = await eventoServicioService.cambiarDeFiesta(req.usuario, req.idsValidados.id, req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.SERVICIOS, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new EventoServicioController();
