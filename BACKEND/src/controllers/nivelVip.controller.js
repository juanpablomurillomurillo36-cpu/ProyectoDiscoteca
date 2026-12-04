/**
 * controllers/nivelVip.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad NivelVip (models/NivelVip.js -> services/nivelVip.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const nivelVipService = require('../services/nivelVip.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class NivelVipController {
  // ---------- /niveles-vip (HU-54) ----------
  listar = async (req, res, next) => {
    try {
      const niveles = await nivelVipService.listar(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('niveles VIP'), datos: niveles });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const nivel = await nivelVipService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/niveles-vip/${nivel.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.NIVEL_VIP.REGISTRADO, datos: nivel });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const nivel = await nivelVipService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Nivel VIP'), datos: nivel });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const nivel = await nivelVipService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.NIVEL_VIP.ACTUALIZADO, datos: nivel });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const nivel = await nivelVipService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.NIVEL_VIP.ESTADO_ACTUALIZADO(nivel.estado), datos: nivel });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new NivelVipController();
