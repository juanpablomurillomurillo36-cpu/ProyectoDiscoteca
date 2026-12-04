/**
 * controllers/listaDestinatarios.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ListaDestinatarios (models/ListaDestinatarios.js -> services/listaDestinatarios.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const listaDestinatariosService = require('../services/listaDestinatarios.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ListaDestinatariosController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await listaDestinatariosService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('listas'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await listaDestinatariosService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/listas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.LISTA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await listaDestinatariosService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Lista'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await listaDestinatariosService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.LISTA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  eliminar = async (req, res, next) => {
    try {
      await listaDestinatariosService.eliminar(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.LISTA.ELIMINADA });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ListaDestinatariosController();
