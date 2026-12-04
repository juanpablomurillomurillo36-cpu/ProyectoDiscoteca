/**
 * controllers/codigoVinculacion.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CodigoVinculacion (models/CodigoVinculacion.js -> services/codigoVinculacion.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const codigoVinculacionService = require('../services/codigoVinculacion.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class CodigoVinculacionController {
  generarMiEnlace = async (req, res, next) => {
    try {
      const datos = await codigoVinculacionService.enlaceParaUsuario(req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.TELEGRAM.ENLACE_GENERADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  generarEnlaceCliente = async (req, res, next) => {
    try {
      const datos = await codigoVinculacionService.enlaceParaCliente(req.idsValidados.id, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.TELEGRAM.ENLACE_GENERADO, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new CodigoVinculacionController();
