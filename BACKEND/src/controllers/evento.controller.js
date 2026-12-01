/**
 * controllers/evento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Evento (models/Evento.js -> services/evento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const eventoService = require('../services/evento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');
const { mensajeIndicador } = require('../utils/indicadores');

class EventoController {
  misEventos = capturarAsync(async (req, res) => {
    const datos = await eventoService.misEventos(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('eventos'), datos });
  });

  solicitarFiesta = capturarAsync(async (req, res) => {
    const datos = await eventoService.solicitarFiesta(req.usuario, req.body);
    return respuesta.creado(res, { mensaje: MENSAJES.FIESTA.SOLICITADA, datos });
  });

  miEvento = capturarAsync(async (req, res) => {
    const datos = await eventoService.detalleFiesta(req.usuario, req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Evento'), datos });
  });

  modificarFiesta = capturarAsync(async (req, res) => {
    const datos = await eventoService.modificarFiesta(req.usuario, req.idsValidados.id, req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.ACTUALIZADA, datos });
  });

  cancelarFiesta = capturarAsync(async (req, res) => {
    const datos = await eventoService.cancelarFiesta(req.usuario, req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.CANCELADA, datos });
  });

  // ---------- /eventos ----------
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await eventoService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.EVENTO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('eventos');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await eventoService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/eventos/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.EVENTO.REGISTRADO, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await eventoService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Evento'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await eventoService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ACTUALIZADO, datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await eventoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  /** DELETE = cancelacion logica (requiere ?motivo o cuerpo con motivo). */
  cancelar = capturarAsync(async (req, res) => {
    await eventoService.cambiarEstado(req.idsValidados.id, { estado: 'cancelado', motivo: req.body?.motivo ?? req.query.motivo }, req.usuario);
    return res.status(204).end();
  });

  asistentes = capturarAsync(async (req, res) => {
    const datos = await eventoService.asistentes(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ASISTENTES, datos });
  });

  // ---------- cartelera publica y portal del cliente ----------
  cartelera = capturarAsync(async (req, res) => {
    const datos = await eventoService.cartelera(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.CARTELERA, datos });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await eventoService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.REPORTE, datos });
  });

  /** HU-145 (spec 020): indicador de desempeno. */
  tematicosVsPrivadas = capturarAsync(async (req, res) => {
    const datos = await eventoService.tematicosVsPrivadas(req.query);
    return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.COMPARATIVO), datos });
  });
}

module.exports = new EventoController();
