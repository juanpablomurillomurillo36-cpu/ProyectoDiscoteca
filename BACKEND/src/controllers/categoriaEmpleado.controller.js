/**
 * controllers/categoriaEmpleado.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CategoriaEmpleado (models/CategoriaEmpleado.js -> services/categoriaEmpleado.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const categoriaEmpleadoService = require('../services/categoriaEmpleado.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class CategoriaEmpleadoController {
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await categoriaEmpleadoService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.CATEGORIA_EMPLEADO.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('categorias de empleado');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await categoriaEmpleadoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/categorias-empleados/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.CATEGORIA_EMPLEADO.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await categoriaEmpleadoService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Categoria de empleado'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await categoriaEmpleadoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_EMPLEADO.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await categoriaEmpleadoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CATEGORIA_EMPLEADO.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new CategoriaEmpleadoController();
