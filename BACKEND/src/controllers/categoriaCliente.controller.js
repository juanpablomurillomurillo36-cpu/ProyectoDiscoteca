/**
 * controllers/categoriaCliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CategoriaCliente (models/CategoriaCliente.js -> services/categoriaCliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const categoriaClienteService = require('../services/categoriaCliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { ESTADO } = require('../utils/constants');
const { capturarAsync } = require('../middleware/errorHandler');

class CategoriaClienteController {
  // ---------- /categorias-clientes (HU-38..HU-41) ----------
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await categoriaClienteService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.CATEGORIA_CLIENTE.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('categorias de clientes');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const categoria = await categoriaClienteService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/categorias-clientes/${categoria.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.REGISTRADA, datos: categoria });
  });

  obtener = capturarAsync(async (req, res) => {
    const categoria = await categoriaClienteService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Categoria'), datos: categoria });
  });

  actualizar = capturarAsync(async (req, res) => {
    const categoria = await categoriaClienteService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.ACTUALIZADA, datos: categoria });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const categoria = await categoriaClienteService.cambiarEstado(req.idsValidados.id, req.body?.estado, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.ESTADO_ACTUALIZADO(categoria.estado), datos: categoria });
  });

  /** DELETE = inactivacion logica (constitucion II). */
  eliminar = capturarAsync(async (req, res) => {
    await categoriaClienteService.cambiarEstado(req.idsValidados.id, ESTADO.INACTIVO, req.usuario);
    return res.status(204).end();
  });
}

module.exports = new CategoriaClienteController();
