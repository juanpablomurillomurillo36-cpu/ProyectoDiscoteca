/**
 * controllers/recompensa.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Recompensa (models/Recompensa.js -> services/recompensa.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const recompensaService = require('../services/recompensa.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class RecompensaController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await recompensaService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('recompensas'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await recompensaService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Recompensa'), datos });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await recompensaService.crear(req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.PUNTOS.RECOMPENSA_REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await recompensaService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.RECOMPENSA_ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new RecompensaController();
