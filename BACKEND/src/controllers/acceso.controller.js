/**
 * controllers/acceso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Acceso (models/Acceso.js -> services/acceso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const accesoService = require('../services/acceso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class AccesoController {
  /** GET /auth/accesos  (HU-19) */
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await accesoService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.AUTH.ACCESOS, datos, total, pagina, limite });
  });
}

module.exports = new AccesoController();
