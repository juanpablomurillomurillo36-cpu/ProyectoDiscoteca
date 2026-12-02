/**
 * controllers/suscripcionCliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad SuscripcionCliente (models/SuscripcionCliente.js -> services/suscripcionCliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const suscripcionClienteService = require('../services/suscripcionCliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class SuscripcionClienteController {
  misSuscripciones = capturarAsync(async (req, res) => {
    const datos = await suscripcionClienteService.misSuscripciones(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.PREFERENCIAS, datos });
  });

  actualizarMisSuscripciones = capturarAsync(async (req, res) => {
    const datos = await suscripcionClienteService.actualizarMias(req.usuario, req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.ACTUALIZADAS, datos });
  });

  /** POST /suscripciones/baja?token (publico, RNF-PRI-04) */
  bajaPorToken = capturarAsync(async (req, res) => {
    const datos = await suscripcionClienteService.bajaPorToken(req.query.token ?? req.body?.token);
    return respuesta.exito(res, { mensaje: MENSAJES.SUSCRIPCION.BAJA_OK(datos.tipo), datos });
  });
}

module.exports = new SuscripcionClienteController();
