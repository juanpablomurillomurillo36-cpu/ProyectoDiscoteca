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

class CategoriaClienteController {
  // ---------- /categorias-clientes (HU-38..HU-41) ----------
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await categoriaClienteService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.CATEGORIA_CLIENTE.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('categorias de clientes');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const categoria = await categoriaClienteService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/categorias-clientes/${categoria.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.REGISTRADA, datos: categoria });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const categoria = await categoriaClienteService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Categoria'), datos: categoria });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const categoria = await categoriaClienteService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.ACTUALIZADA, datos: categoria });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const categoria = await categoriaClienteService.cambiarEstado(req.idsValidados.id, req.body?.estado, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_CLIENTE.ESTADO_ACTUALIZADO(categoria.estado), datos: categoria });
    } catch (error) {
      return next(error);
    }
  };

  /** DELETE = inactivacion logica (constitucion II). */
  eliminar = async (req, res, next) => {
    try {
      await categoriaClienteService.cambiarEstado(req.idsValidados.id, ESTADO.INACTIVO, req.usuario);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new CategoriaClienteController();
