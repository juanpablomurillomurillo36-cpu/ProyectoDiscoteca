/**
 * controllers/suscripcionCliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad SuscripcionCliente (models/SuscripcionCliente.js -> services/suscripcionCliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const suscripcionClienteService = require('../services/suscripcionCliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class SuscripcionClienteController {
  misSuscripciones = async (req, res, next) => {
    try {
      const datos = await suscripcionClienteService.misSuscripciones(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.PREFERENCIAS, datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizarMisSuscripciones = async (req, res, next) => {
    try {
      const datos = await suscripcionClienteService.actualizarMias(req.usuario, req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.ACTUALIZADAS, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /suscripciones/baja?token (publico, RNF-PRI-04) */
  bajaPorToken = async (req, res, next) => {
    try {
      const datos = await suscripcionClienteService.bajaPorToken(req.query.token ?? req.body?.token);
      return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.BAJA_OK(datos.tipo), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new SuscripcionClienteController();
