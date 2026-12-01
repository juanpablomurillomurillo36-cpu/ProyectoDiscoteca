/**
 * controllers/codigoVinculacion.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CodigoVinculacion (models/CodigoVinculacion.js -> services/codigoVinculacion.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const codigoVinculacionService = require('../services/codigoVinculacion.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class CodigoVinculacionController {
  generarMiEnlace = capturarAsync(async (req, res) => {
    const datos = await codigoVinculacionService.enlaceParaUsuario(req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.TELEGRAM.ENLACE_GENERADO, datos });
  });

  generarEnlaceCliente = capturarAsync(async (req, res) => {
    const datos = await codigoVinculacionService.enlaceParaCliente(req.idsValidados.id, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.TELEGRAM.ENLACE_GENERADO, datos });
  });
}

module.exports = new CodigoVinculacionController();
