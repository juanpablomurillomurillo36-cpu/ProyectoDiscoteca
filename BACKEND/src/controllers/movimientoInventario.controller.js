/**
 * controllers/movimientoInventario.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad MovimientoInventario (models/MovimientoInventario.js -> services/movimientoInventario.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const movimientoInventarioService = require('../services/movimientoInventario.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class MovimientoInventarioController {
  kardex = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await movimientoInventarioService.kardex(req.idsValidados.id, req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.PRODUCTO.KARDEX, datos, total, pagina, limite });
  });
}

module.exports = new MovimientoInventarioController();
