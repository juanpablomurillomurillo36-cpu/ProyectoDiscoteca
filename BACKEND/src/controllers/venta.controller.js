/**
 * controllers/venta.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Venta (models/Venta.js -> services/venta.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const ventaService = require('../services/venta.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');
const { mensajeIndicador } = require('../utils/indicadores');

class VentaController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await ventaService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.VENTA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('ventas');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await ventaService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/ventas/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.VENTA.REGISTRADA, datos });
  });

  comprobantes = capturarAsync(async (req, res) => {
    const datos = await ventaService.comprobantes(req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.VENTA.COMPROBANTES, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await ventaService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Venta'), datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await ventaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.VENTA.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  comprobante = capturarAsync(async (req, res) => {
    const datos = await ventaService.comprobante(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.VENTA.COMPROBANTE, datos });
  });

  enviarComprobante = capturarAsync(async (req, res) => {
    const datos = await ventaService.enviarComprobante(req.idsValidados.id, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.VENTA.ENVIADO, datos });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await ventaService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.VENTA.REPORTE, datos });
  });

  /** HU-143 (spec 020): indicador de desempeno. */
  ventasMensuales = capturarAsync(async (req, res) => {
    const datos = await ventaService.ventasMensuales(req.query);
    return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.VENTAS_MENSUALES), datos });
  });
}

module.exports = new VentaController();
