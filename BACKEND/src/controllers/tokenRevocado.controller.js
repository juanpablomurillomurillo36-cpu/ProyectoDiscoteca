/**
 * controllers/tokenRevocado.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad TokenRevocado (models/TokenRevocado.js -> services/tokenRevocado.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const tokenRevocadoService = require('../services/tokenRevocado.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class TokenRevocadoController {
  /** POST /auth/logout  (HU-18) */
  cerrarSesion = capturarAsync(async (req, res) => {
    await tokenRevocadoService.cerrarSesion(req.usuario, req.sesion, contextoDe(req));
    return respuesta.exito(res, { mensaje: MENSAJES.AUTH.LOGOUT });
  });
}

module.exports = new TokenRevocadoController();
