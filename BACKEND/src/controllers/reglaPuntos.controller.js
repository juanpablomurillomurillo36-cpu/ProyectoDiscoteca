/**
 * controllers/reglaPuntos.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ReglaPuntos (models/ReglaPuntos.js -> services/reglaPuntos.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const reglaPuntosService = require('../services/reglaPuntos.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ReglaPuntosController {
  listar = capturarAsync(async (req, res) => {
    const datos = await reglaPuntosService.listar(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('reglas de puntos'), datos });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await reglaPuntosService.crear(req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.PUNTOS.REGLA_REGISTRADA, datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await reglaPuntosService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.REGLA_ACTUALIZADA, datos });
  });
}

module.exports = new ReglaPuntosController();
