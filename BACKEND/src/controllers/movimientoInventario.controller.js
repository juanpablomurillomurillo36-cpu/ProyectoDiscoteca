/**
 * controllers/movimientoInventario.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad MovimientoInventario (models/MovimientoInventario.js -> services/movimientoInventario.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const movimientoInventarioService = require('../services/movimientoInventario.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class MovimientoInventarioController {
  kardex = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await movimientoInventarioService.kardex(req.idsValidados.id, req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.PRODUCTO.KARDEX, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new MovimientoInventarioController();
