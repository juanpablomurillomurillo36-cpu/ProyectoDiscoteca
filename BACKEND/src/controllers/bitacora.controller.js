/**
 * controllers/bitacora.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Bitacora (models/Bitacora.js -> services/bitacora.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const bitacoraService = require('../services/bitacora.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class BitacoraController {
  /** GET /usuarios/:id/historial  (HU-13 esc. 1) */
  historialUsuario = capturarAsync(async (req, res) => {
    const registros = await bitacoraService.historialUsuario(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.HISTORIAL, datos: registros });
  });
}

module.exports = new BitacoraController();
