/**
 * controllers/tokenRecuperacion.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad TokenRecuperacion (models/TokenRecuperacion.js -> services/tokenRecuperacion.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const tokenRecuperacionService = require('../services/tokenRecuperacion.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class TokenRecuperacionController {
  /** POST /auth/recuperar  (HU-16) */
  recuperar = async (req, res, next) => {
    try {
      const datos = await tokenRecuperacionService.solicitarRecuperacion(req.body, contextoDe(req));
      return respuesta.exito(res, { mensaje: MENSAJES.AUTH.RECUPERAR_GENERICO, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /auth/restablecer  (HU-17) */
  restablecer = async (req, res, next) => {
    try {
      await tokenRecuperacionService.restablecer(req.body, contextoDe(req));
      return respuesta.exito(res, { mensaje: MENSAJES.AUTH.CONTRASENA_ACTUALIZADA });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new TokenRecuperacionController();
