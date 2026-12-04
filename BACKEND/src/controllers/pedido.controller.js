/**
 * controllers/pedido.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Pedido (models/Pedido.js -> services/pedido.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const pedidoService = require('../services/pedido.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class PedidoController {
  misPedidos = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await pedidoService.misPedidos(req.usuario, req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('pedidos'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  prePedido = async (req, res, next) => {
    try {
      const datos = await pedidoService.prePedido(req.usuario, req.body);
      return respuesta.creado(res, { mensaje: MENSAJES.PEDIDO.REGISTRADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  miPedido = async (req, res, next) => {
    try {
      const datos = await pedidoService.miPedido(req.usuario, req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Pedido'), datos });
    } catch (error) {
      return next(error);
    }
  };

  modificarMiPedido = async (req, res, next) => {
    try {
      const datos = await pedidoService.modificarMio(req.usuario, req.idsValidados.id, req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await pedidoService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.PEDIDO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('pedidos');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await pedidoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/pedidos/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PEDIDO.REGISTRADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await pedidoService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Pedido'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await pedidoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await pedidoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  asociarCliente = async (req, res, next) => {
    try {
      const datos = await pedidoService.asociarCliente(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.CLIENTE_ASOCIADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /pedidos/:id/cobro */
  cobrar = async (req, res, next) => {
    try {
      const { venta, advertencia } = await pedidoService.cobrar(req.idsValidados.id, req.body, req.usuario);
      res.set('Location', `/api/v1/ventas/${venta.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.VENTA.COBRADA, datos: venta, meta: { advertencias: advertencia ? [advertencia] : [] } });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await pedidoService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new PedidoController();
