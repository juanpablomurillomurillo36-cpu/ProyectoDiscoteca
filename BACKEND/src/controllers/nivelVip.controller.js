/**
 * controllers/nivelVip.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad NivelVip (models/NivelVip.js -> services/nivelVip.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const nivelVipService = require('../services/nivelVip.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class NivelVipController {
  // ---------- /niveles-vip (HU-54) ----------
  listar = capturarAsync(async (req, res) => {
    const niveles = await nivelVipService.listar(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('niveles VIP'), datos: niveles });
  });

  crear = capturarAsync(async (req, res) => {
    const nivel = await nivelVipService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/niveles-vip/${nivel.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.NIVEL_VIP.REGISTRADO, datos: nivel });
  });

  obtener = capturarAsync(async (req, res) => {
    const nivel = await nivelVipService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Nivel VIP'), datos: nivel });
  });

  actualizar = capturarAsync(async (req, res) => {
    const nivel = await nivelVipService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.NIVEL_VIP.ACTUALIZADO, datos: nivel });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const nivel = await nivelVipService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.NIVEL_VIP.ESTADO_ACTUALIZADO(nivel.estado), datos: nivel });
  });
}

module.exports = new NivelVipController();
