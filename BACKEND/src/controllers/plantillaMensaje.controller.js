/**
 * controllers/plantillaMensaje.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad PlantillaMensaje (models/PlantillaMensaje.js -> services/plantillaMensaje.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const plantillaMensajeService = require('../services/plantillaMensaje.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class PlantillaMensajeController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await plantillaMensajeService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('plantillas'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await plantillaMensajeService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/plantillas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PLANTILLA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await plantillaMensajeService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Plantilla'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await plantillaMensajeService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  eliminar = async (req, res, next) => {
    try {
      await plantillaMensajeService.eliminar(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.ELIMINADA });
    } catch (error) {
      return next(error);
    }
  };

  duplicar = async (req, res, next) => {
    try {
      const datos = await plantillaMensajeService.duplicar(req.idsValidados.id, req.usuario);
      res.set('Location', `/api/v1/plantillas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PLANTILLA.DUPLICADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  enviarPrueba = async (req, res, next) => {
    try {
      const datos = await plantillaMensajeService.enviarPrueba(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.PRUEBA_ENVIADA(datos.canal), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new PlantillaMensajeController();
