/**
 * controllers/movimientoPuntos.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad MovimientoPuntos (models/MovimientoPuntos.js -> services/movimientoPuntos.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const movimientoPuntosService = require('../services/movimientoPuntos.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class MovimientoPuntosController {
  misPuntos = async (req, res, next) => {
    try {
      const datos = await movimientoPuntosService.misPuntos(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.MIS_PUNTOS, datos });
    } catch (error) {
      return next(error);
    }
  };

  buscarClientes = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await movimientoPuntosService.buscarClientes(req.query);
      const mensaje = total === 0 ? MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO : MENSAJES.EXITO.LISTA('clientes');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  saldo = async (req, res, next) => {
    try {
      const datos = await movimientoPuntosService.saldoDe(req.idsValidados.idCliente);
      return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.SALDO, datos });
    } catch (error) {
      return next(error);
    }
  };

  movimientos = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await movimientoPuntosService.movimientosDe(req.idsValidados.idCliente, req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('movimientos de puntos'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  canjear = async (req, res, next) => {
    try {
      const datos = await movimientoPuntosService.canjear(req.body, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.PUNTOS.CANJE_REALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await movimientoPuntosService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new MovimientoPuntosController();
