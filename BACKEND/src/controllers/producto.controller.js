/**
 * controllers/producto.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Producto (models/Producto.js -> services/producto.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const productoService = require('../services/producto.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ProductoController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await productoService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.PRODUCTO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('productos');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const producto = await productoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/productos/${producto.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PRODUCTO.REGISTRADO, datos: producto });
    } catch (error) {
      return next(error);
    }
  };

  alertas = async (req, res, next) => {
    try {
      const productos = await productoService.alertas();
      return respuesta.exito(res, { mensaje: MENSAJES.PRODUCTO.ALERTAS, datos: productos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const producto = await productoService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Producto'), datos: producto });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const producto = await productoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PRODUCTO.ACTUALIZADO, datos: producto });
    } catch (error) {
      return next(error);
    }
  };

  existenciaInicial = async (req, res, next) => {
    try {
      const datos = await productoService.registrarExistenciaInicial(req.idsValidados.id, req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.PRODUCTO.EXISTENCIA_INICIAL, datos });
    } catch (error) {
      return next(error);
    }
  };

  ajustar = async (req, res, next) => {
    try {
      const datos = await productoService.ajustar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.PRODUCTO.AJUSTE, datos });
    } catch (error) {
      return next(error);
    }
  };

  definirLimites = async (req, res, next) => {
    try {
      const producto = await productoService.definirLimites(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PRODUCTO.LIMITES, datos: producto });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const producto = await productoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PRODUCTO.ESTADO_ACTUALIZADO(producto.estado), datos: producto });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const reporte = await productoService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.PRODUCTO.REPORTE, datos: reporte });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ProductoController();
