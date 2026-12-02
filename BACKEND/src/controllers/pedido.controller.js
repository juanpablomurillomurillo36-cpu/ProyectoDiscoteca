/**
 * controllers/pedido.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Pedido (models/Pedido.js -> services/pedido.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const pedidoService = require('../services/pedido.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class PedidoController {
  misPedidos = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await pedidoService.misPedidos(req.usuario, req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('pedidos'), datos, total, pagina, limite });
  });

  prePedido = capturarAsync(async (req, res) => {
    const datos = await pedidoService.prePedido(req.usuario, req.body);
    return respuesta.creado(res, { mensaje: MENSAJES.PEDIDO.REGISTRADO, datos });
  });

  miPedido = capturarAsync(async (req, res) => {
    const datos = await pedidoService.miPedido(req.usuario, req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Pedido'), datos });
  });

  modificarMiPedido = capturarAsync(async (req, res) => {
    const datos = await pedidoService.modificarMio(req.usuario, req.idsValidados.id, req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ACTUALIZADO, datos });
  });

  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await pedidoService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.PEDIDO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('pedidos');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await pedidoService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/pedidos/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.PEDIDO.REGISTRADO, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await pedidoService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Pedido'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await pedidoService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ACTUALIZADO, datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await pedidoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  asociarCliente = capturarAsync(async (req, res) => {
    const datos = await pedidoService.asociarCliente(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.CLIENTE_ASOCIADO, datos });
  });

  /** POST /pedidos/:id/cobro */
  cobrar = capturarAsync(async (req, res) => {
    const { venta, advertencia } = await pedidoService.cobrar(req.idsValidados.id, req.body, req.usuario);
    res.set('Location', `/api/v1/ventas/${venta.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.VENTA.COBRADA, datos: venta, meta: { advertencias: advertencia ? [advertencia] : [] } });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await pedidoService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.PEDIDO.REPORTE, datos });
  });
}

module.exports = new PedidoController();
