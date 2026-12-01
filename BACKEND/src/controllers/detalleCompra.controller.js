/**
 * controllers/detalleCompra.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad DetalleCompra (models/DetalleCompra.js -> services/detalleCompra.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const detalleCompraService = require('../services/detalleCompra.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class DetalleCompraController {
  /** GET /compras/:id/detalles (solo lectura) */
  listar = capturarAsync(async (req, res) => {
    const datos = await detalleCompraService.listarDeCompra(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('lineas de la compra'), datos });
  });
}

module.exports = new DetalleCompraController();
