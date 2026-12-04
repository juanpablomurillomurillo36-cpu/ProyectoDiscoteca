/**
 * controllers/agendaEmpleado.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AgendaEmpleado (models/AgendaEmpleado.js -> services/agendaEmpleado.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const agendaEmpleadoService = require('../services/agendaEmpleado.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { mensajeIndicador } = require('../utils/indicadores');

class AgendaEmpleadoController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await agendaEmpleadoService.listar(req.query, req.usuario);
      const mensaje = total === 0 ? MENSAJES.AGENDA.SIN_ACTIVIDADES : MENSAJES.EXITO.LISTA('actividades de agenda');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  programar = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.programar(req.body, req.usuario);
      res.set('Location', `/api/v1/agenda-empleados/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.AGENDA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.obtenerPorId(req.idsValidados.id, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Actividad'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.reporte(req.query, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-142 (spec 020): indicador de desempeno. */
  programacionServicios = async (req, res, next) => {
    try {
      const datos = await agendaEmpleadoService.programacionServicios(req.query);
      return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.PROGRAMACION), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new AgendaEmpleadoController();
