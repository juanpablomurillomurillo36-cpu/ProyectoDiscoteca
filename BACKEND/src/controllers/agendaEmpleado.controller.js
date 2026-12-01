/**
 * controllers/agendaEmpleado.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad AgendaEmpleado (models/AgendaEmpleado.js -> services/agendaEmpleado.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const agendaEmpleadoService = require('../services/agendaEmpleado.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');
const { mensajeIndicador } = require('../utils/indicadores');

class AgendaEmpleadoController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await agendaEmpleadoService.listar(req.query, req.usuario);
    const mensaje = total === 0 ? MENSAJES.AGENDA.SIN_ACTIVIDADES : MENSAJES.EXITO.LISTA('actividades de agenda');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  programar = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.programar(req.body, req.usuario);
    res.set('Location', `/api/v1/agenda-empleados/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.AGENDA.REGISTRADA, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.obtenerPorId(req.idsValidados.id, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Actividad'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.ACTUALIZADA, datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.reporte(req.query, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.AGENDA.REPORTE, datos });
  });

  /** HU-142 (spec 020): indicador de desempeno. */
  programacionServicios = capturarAsync(async (req, res) => {
    const datos = await agendaEmpleadoService.programacionServicios(req.query);
    return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.PROGRAMACION), datos });
  });
}

module.exports = new AgendaEmpleadoController();
