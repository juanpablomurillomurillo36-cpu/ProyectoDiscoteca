/**
 * controllers/movimientoPuntos.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad MovimientoPuntos (models/MovimientoPuntos.js -> services/movimientoPuntos.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const movimientoPuntosService = require('../services/movimientoPuntos.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class MovimientoPuntosController {
  misPuntos = capturarAsync(async (req, res) => {
    const datos = await movimientoPuntosService.misPuntos(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.MIS_PUNTOS, datos });
  });

  buscarClientes = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await movimientoPuntosService.buscarClientes(req.query);
    const mensaje = total === 0 ? MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO : MENSAJES.EXITO.LISTA('clientes');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  saldo = capturarAsync(async (req, res) => {
    const datos = await movimientoPuntosService.saldoDe(req.idsValidados.idCliente);
    return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.SALDO, datos });
  });

  movimientos = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await movimientoPuntosService.movimientosDe(req.idsValidados.idCliente, req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('movimientos de puntos'), datos, total, pagina, limite });
  });

  canjear = capturarAsync(async (req, res) => {
    const datos = await movimientoPuntosService.canjear(req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.PUNTOS.CANJE_REALIZADO, datos });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await movimientoPuntosService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.REPORTE, datos });
  });
}

module.exports = new MovimientoPuntosController();
