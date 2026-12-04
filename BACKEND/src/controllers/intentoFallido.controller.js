/**
 * controllers/intentoFallido.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad IntentoFallido (models/IntentoFallido.js -> services/intentoFallido.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const intentoFallidoService = require('../services/intentoFallido.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class IntentoFallidoController {
  /** GET /ingresos/intentos-fallidos (spec 009, FR-007; solo lectura) */
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await intentoFallidoService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('intentos de ingreso denegados'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new IntentoFallidoController();
