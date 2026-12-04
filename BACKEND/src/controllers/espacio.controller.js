/**
 * controllers/espacio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Espacio (models/Espacio.js -> services/espacio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const espacioService = require('../services/espacio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class EspacioController {
  /** GET /espacios/disponibles: tambien la consulta el cliente para reservar (013, HU-88, RN-21). */
  disponibles = async (req, res, next) => {
    try {
      const datos = await espacioService.consultarDisponibles(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.ESPACIO.DISPONIBLES, datos });
    } catch (error) {
      return next(error);
    }
  };

  // ---------- /espacios (HU-81) ----------
  listar = async (req, res, next) => {
    try {
      const datos = await espacioService.listar(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('espacios'), datos });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await espacioService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/espacios/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.ESPACIO.REGISTRADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await espacioService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Espacio'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await espacioService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.ESPACIO.ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await espacioService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.ESPACIO.ESTADO_ACTUALIZADO(datos.espacio.estado), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new EspacioController();
