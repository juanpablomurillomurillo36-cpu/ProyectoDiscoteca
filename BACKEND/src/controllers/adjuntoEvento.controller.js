/**
 * controllers/adjuntoEvento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AdjuntoEvento (models/AdjuntoEvento.js -> services/adjuntoEvento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const adjuntoEventoService = require('../services/adjuntoEvento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class AdjuntoEventoController {
  agregar = capturarAsync(async (req, res) => {
    const datos = await adjuntoEventoService.agregar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.EVENTO.ADJUNTO, datos });
  });
}

module.exports = new AdjuntoEventoController();
