/**
 * controllers/listaCliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ListaCliente (models/ListaCliente.js -> services/listaCliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const listaClienteService = require('../services/listaCliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ListaClienteController {
  actualizarMiembros = async (req, res, next) => {
    try {
      const datos = await listaClienteService.actualizarMiembros(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.LISTA.MIEMBROS_ACTUALIZADOS, datos });
    } catch (error) {
      return next(error);
    }
  };

  importar = async (req, res, next) => {
    try {
      const datos = await listaClienteService.importar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.LISTA.IMPORTADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  exportar = async (req, res, next) => {
    try {
      const datos = await listaClienteService.exportar(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.LISTA.EXPORTADA, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ListaClienteController();
