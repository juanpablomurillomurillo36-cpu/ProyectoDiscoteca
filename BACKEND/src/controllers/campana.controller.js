/**
 * controllers/campana.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Campana (models/Campana.js -> services/campana.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const campanaService = require('../services/campana.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class CampanaController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await campanaService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('campanas'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await campanaService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/campanas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.CAMPANA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await campanaService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Campana'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await campanaService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CAMPANA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await campanaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CAMPANA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  enviarAhora = async (req, res, next) => {
    try {
      const datos = await campanaService.enviarAhora(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: datos.aviso ?? MENSAJES.CAMPANA.ENVIADA, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new CampanaController();
