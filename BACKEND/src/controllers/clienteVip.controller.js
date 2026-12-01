/**
 * controllers/clienteVip.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ClienteVip (models/ClienteVip.js -> services/clienteVip.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const clienteVipService = require('../services/clienteVip.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ClienteVipController {
  // ---------- /clientes-vip (HU-49..HU-53) ----------
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await clienteVipService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.CLIENTE_VIP.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('clientes VIP');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const vip = await clienteVipService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/clientes-vip/${vip.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE_VIP.REGISTRADO, datos: vip });
  });

  obtener = capturarAsync(async (req, res) => {
    const detalle = await clienteVipService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Cliente VIP'), datos: detalle });
  });

  actualizar = capturarAsync(async (req, res) => {
    const vip = await clienteVipService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE_VIP.ACTUALIZADO, datos: vip });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const vip = await clienteVipService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE_VIP.ESTADO_ACTUALIZADO(vip.estado), datos: vip });
  });

  reporte = capturarAsync(async (req, res) => {
    const reporte = await clienteVipService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE_VIP.REPORTE, datos: reporte });
  });
}

module.exports = new ClienteVipController();
