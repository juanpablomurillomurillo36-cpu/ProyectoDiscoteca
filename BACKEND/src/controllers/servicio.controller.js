/**
 * controllers/servicio.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Servicio (models/Servicio.js -> services/servicio.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const servicioService = require('../services/servicio.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { mensajeIndicador } = require('../utils/indicadores');

class ServicioController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await servicioService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.SERVICIO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('servicios');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const servicio = await servicioService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/servicios/${servicio.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.SERVICIO.REGISTRADO, datos: servicio });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const servicio = await servicioService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Servicio'), datos: servicio });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const servicio = await servicioService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.SERVICIO.ACTUALIZADO, datos: servicio });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const servicio = await servicioService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.SERVICIO.ACTUALIZADO, datos: servicio });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const servicio = await servicioService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.SERVICIO.ESTADO_ACTUALIZADO(servicio.estado), datos: servicio });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const reporte = await servicioService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.SERVICIO.REPORTE, datos: reporte });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-141 (spec 020): indicador de desempeno. */
  serviciosSolicitados = async (req, res, next) => {
    try {
      const datos = await servicioService.serviciosSolicitados(req.query);
      return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.SERVICIOS), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ServicioController();
