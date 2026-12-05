/**
 * controllers/agendaEvento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AgendaEvento (models/AgendaEvento.js -> services/agendaEvento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const agendaEventoService = require('../services/agendaEvento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class AgendaEventoController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await agendaEventoService.listar(req.query, req.usuario);
      const mensaje = total === 0 ? MENSAJES.AGENDA_EVENTO.SIN_ACTIVIDADES : MENSAJES.EXITO.LISTA('actividades de eventos');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  programar = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.programar(req.body, req.usuario);
      res.set('Location', `/api/v1/agenda-eventos/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.AGENDA_EVENTO.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.obtenerPorId(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Actividad'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  asignar = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.asignar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.ASIGNACIONES, datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await agendaEventoService.reporte(req.query, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA_EVENTO.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new AgendaEventoController();
