/**
 * controllers/adjuntoCompra.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AdjuntoCompra (models/AdjuntoCompra.js -> services/adjuntoCompra.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const adjuntoCompraService = require('../services/adjuntoCompra.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class AdjuntoCompraController {
  agregar = async (req, res, next) => {
    try {
      const adjunto = await adjuntoCompraService.agregar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.COMPRA.ADJUNTO_REGISTRADO, datos: adjunto });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new AdjuntoCompraController();
