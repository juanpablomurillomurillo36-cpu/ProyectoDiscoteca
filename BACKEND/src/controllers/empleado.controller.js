/**
 * controllers/empleado.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Empleado (models/Empleado.js -> services/empleado.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const empleadoService = require('../services/empleado.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class EmpleadoController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await empleadoService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.EMPLEADO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('empleados');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await empleadoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/empleados/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.EMPLEADO.REGISTRADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await empleadoService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Empleado'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await empleadoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EMPLEADO.ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await empleadoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EMPLEADO.ESTADO_ACTUALIZADO(datos.empleado.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await empleadoService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.EMPLEADO.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new EmpleadoController();
