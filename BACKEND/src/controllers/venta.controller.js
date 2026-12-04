/**
 * controllers/venta.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Venta (models/Venta.js -> services/venta.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const ventaService = require('../services/venta.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { mensajeIndicador } = require('../utils/indicadores');

class VentaController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await ventaService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.VENTA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('ventas');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await ventaService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/ventas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.VENTA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  comprobantes = async (req, res, next) => {
    try {
      const datos = await ventaService.comprobantes(req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.VENTA.COMPROBANTES, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await ventaService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Venta'), datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await ventaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.VENTA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  comprobante = async (req, res, next) => {
    try {
      const datos = await ventaService.comprobante(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.VENTA.COMPROBANTE, datos });
    } catch (error) {
      return next(error);
    }
  };

  enviarComprobante = async (req, res, next) => {
    try {
      const datos = await ventaService.enviarComprobante(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.VENTA.ENVIADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await ventaService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.VENTA.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-143 (spec 020): indicador de desempeno. */
  ventasMensuales = async (req, res, next) => {
    try {
      const datos = await ventaService.ventasMensuales(req.query);
      return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.VENTAS_MENSUALES), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new VentaController();
