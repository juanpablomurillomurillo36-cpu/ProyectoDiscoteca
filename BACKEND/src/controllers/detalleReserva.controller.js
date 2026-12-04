/**
 * controllers/detalleReserva.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad DetalleReserva (models/DetalleReserva.js -> services/detalleReserva.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const detalleReservaService = require('../services/detalleReserva.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class DetalleReservaController {
  /** GET /reservas/:id/detalles (solo lectura) */
  listar = async (req, res, next) => {
    try {
      const datos = await detalleReservaService.listarDeReserva(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('servicios de la reserva'), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new DetalleReservaController();
