/**
 * controllers/tokenRecuperacion.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad TokenRecuperacion (models/TokenRecuperacion.js -> services/tokenRecuperacion.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const tokenRecuperacionService = require('../services/tokenRecuperacion.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class TokenRecuperacionController {
  /** POST /auth/recuperar  (HU-16) */
  recuperar = capturarAsync(async (req, res) => {
    const datos = await tokenRecuperacionService.solicitarRecuperacion(req.body, contextoDe(req));
    return respuesta.exito(res, { mensaje: MENSAJES.AUTH.RECUPERAR_GENERICO, datos });
  });

  /** POST /auth/restablecer  (HU-17) */
  restablecer = capturarAsync(async (req, res) => {
    await tokenRecuperacionService.restablecer(req.body, contextoDe(req));
    return respuesta.exito(res, { mensaje: MENSAJES.AUTH.CONTRASENA_ACTUALIZADA });
  });
}

module.exports = new TokenRecuperacionController();
