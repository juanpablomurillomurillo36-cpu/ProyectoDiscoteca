/**
 * controllers/fichaServicio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad FichaServicio (models/FichaServicio.js -> services/fichaServicio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const fichaServicioService = require('../services/fichaServicio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class FichaServicioController {
  registrar = capturarAsync(async (req, res) => {
    const datos = await fichaServicioService.registrar(req.idsValidados.id, req.idsValidados.idServicio, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.FICHA.SERVICIO_REGISTRADO, datos });
  });
}

module.exports = new FichaServicioController();
