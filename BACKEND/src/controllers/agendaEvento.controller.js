/**
 * controllers/agendaEvento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AgendaEvento (models/AgendaEvento.js -> services/agendaEvento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const agendaEventoService = require('../services/agendaEvento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class AgendaEventoController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await agendaEventoService.listar(req.query);
    const mensaje = total === 0 ? MENSAJES.AGENDA_EVENTO.SIN_ACTIVIDADES : MENSAJES.EXITO.LISTA('actividades de eventos');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  programar = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.programar(req.body, req.usuario);
    res.set('Location', `/api/v1/agenda-eventos/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.AGENDA_EVENTO.REGISTRADA, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Actividad'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ACTUALIZADA, datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  asignar = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.asignar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ASIGNACIONES, datos });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await agendaEventoService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.REPORTE, datos });
  });
}

module.exports = new AgendaEventoController();
