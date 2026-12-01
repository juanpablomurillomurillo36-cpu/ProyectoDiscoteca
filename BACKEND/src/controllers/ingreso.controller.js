/**
 * controllers/ingreso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Ingreso (models/Ingreso.js -> services/ingreso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const ingresoService = require('../services/ingreso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

/** Tipo de dispositivo desde el User-Agent (009, FR-007). */
const contexto = (req) => ({ userAgent: req.get('user-agent') ?? '' });

class IngresoController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await ingresoService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('ingresos'), datos, total, pagina, limite });
  });

  registrarEntrada = capturarAsync(async (req, res) => {
    const resultado = await ingresoService.registrarEntrada(req.body, req.usuario, contexto(req));
    if (resultado.duplicado) return respuesta.exito(res, { mensaje: resultado.mensaje, datos: resultado });
    return respuesta.creado(res, { mensaje: resultado.mensaje, datos: resultado });
  });

  ocupacion = capturarAsync(async (req, res) => {
    const datos = await ingresoService.ocupacion();
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.OCUPACION, datos });
  });

  registrarSalida = capturarAsync(async (req, res) => {
    const resultado = await ingresoService.registrarSalida(req.body, req.usuario, contexto(req));
    return respuesta.creado(res, { mensaje: MENSAJES.INGRESO.SALIDA, datos: resultado });
  });

  registroRapido = capturarAsync(async (req, res) => {
    const resultado = await ingresoService.registroRapido(req.body, req.usuario);
    if (resultado.existente) return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.CLIENTE_EXISTENTE, datos: resultado });
    return respuesta.creado(res, { mensaje: MENSAJES.INGRESO.REGISTRO_RAPIDO, datos: resultado });
  });

  reporte = capturarAsync(async (req, res) => {
    const reporte = await ingresoService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.REPORTE, datos: reporte });
  });
}

module.exports = new IngresoController();
