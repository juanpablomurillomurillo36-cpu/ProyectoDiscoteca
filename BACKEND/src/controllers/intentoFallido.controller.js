/**
 * controllers/intentoFallido.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad IntentoFallido (models/IntentoFallido.js -> services/intentoFallido.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const intentoFallidoService = require('../services/intentoFallido.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class IntentoFallidoController {
  /** GET /ingresos/intentos-fallidos (spec 009, FR-007; solo lectura) */
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await intentoFallidoService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('intentos de ingreso denegados'), datos, total, pagina, limite });
  });
}

module.exports = new IntentoFallidoController();
