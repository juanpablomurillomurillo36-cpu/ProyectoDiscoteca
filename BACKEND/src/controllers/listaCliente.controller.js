/**
 * controllers/listaCliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ListaCliente (models/ListaCliente.js -> services/listaCliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const listaClienteService = require('../services/listaCliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ListaClienteController {
  actualizarMiembros = capturarAsync(async (req, res) => {
    const datos = await listaClienteService.actualizarMiembros(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.LISTA.MIEMBROS_ACTUALIZADOS, datos });
  });

  importar = capturarAsync(async (req, res) => {
    const datos = await listaClienteService.importar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.LISTA.IMPORTADA, datos });
  });

  exportar = capturarAsync(async (req, res) => {
    const datos = await listaClienteService.exportar(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.LISTA.EXPORTADA, datos });
  });
}

module.exports = new ListaClienteController();
