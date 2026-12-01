/**
 * controllers/listaDestinatarios.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ListaDestinatarios (models/ListaDestinatarios.js -> services/listaDestinatarios.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const listaDestinatariosService = require('../services/listaDestinatarios.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ListaDestinatariosController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await listaDestinatariosService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('listas'), datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await listaDestinatariosService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/listas/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.LISTA.REGISTRADA, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await listaDestinatariosService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Lista'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await listaDestinatariosService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.LISTA.ACTUALIZADA, datos });
  });

  eliminar = capturarAsync(async (req, res) => {
    await listaDestinatariosService.eliminar(req.idsValidados.id, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.LISTA.ELIMINADA });
  });
}

module.exports = new ListaDestinatariosController();
