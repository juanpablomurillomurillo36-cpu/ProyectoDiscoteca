/**
 * controllers/detalleVenta.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad DetalleVenta (models/DetalleVenta.js -> services/detalleVenta.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const detalleVentaService = require('../services/detalleVenta.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class DetalleVentaController {
  /** GET /ventas/:id/detalles (solo lectura) */
  listar = capturarAsync(async (req, res) => {
    const datos = await detalleVentaService.listarDeVenta(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('lineas de la venta'), datos });
  });
}

module.exports = new DetalleVentaController();
