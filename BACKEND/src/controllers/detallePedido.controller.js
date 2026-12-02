/**
 * controllers/detallePedido.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad DetallePedido (models/DetallePedido.js -> services/detallePedido.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const detallePedidoService = require('../services/detallePedido.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class DetallePedidoController {
  /** GET /pedidos/:id/detalles (solo lectura) */
  listar = capturarAsync(async (req, res) => {
    const datos = await detallePedidoService.listarDePedido(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('lineas del pedido'), datos });
  });
}

module.exports = new DetallePedidoController();
