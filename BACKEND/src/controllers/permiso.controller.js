/**
 * controllers/permiso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Permiso (models/Permiso.js -> services/permiso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const permisoService = require('../services/permiso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class PermisoController {
  /** GET /permisos  (HU-06) */
  listar = async (req, res, next) => {
    try {
      const { permisos, total, pagina, limite } = await permisoService.listar(req.query);
      return respuesta.exito(res, {
        mensaje: MENSAJES.EXITO.LISTA('permisos'),
        datos: permisos,
        meta: respuesta.construirMeta({ total, pagina, limite, devueltos: permisos.length })
      });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /permisos  (HU-06) */
  crear = async (req, res, next) => {
    try {
      const permiso = await permisoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/permisos/${permiso.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PERMISO.REGISTRADO, datos: permiso });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /permisos/modulos  (HU-06) */
  modulos = async (req, res, next) => {
    try {
      const modulos = await permisoService.listarModulos();
      return respuesta.exito(res, { mensaje: MENSAJES.PERMISO.MODULOS, datos: modulos });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /permisos/:id */
  obtener = async (req, res, next) => {
    try {
      const permiso = await permisoService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Permiso'), datos: permiso });
    } catch (error) {
      return next(error);
    }
  };

  /** PUT /permisos/:id  (2026-12-05: nombre, descripcion y acciones de un permiso-paquete) */
  actualizar = async (req, res, next) => {
    try {
      const permiso = await permisoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PERMISO.ACTUALIZADO, datos: permiso });
    } catch (error) {
      return next(error);
    }
  };

  /** PATCH /permisos/:id/estado  (HU-08) */
  cambiarEstado = async (req, res, next) => {
    try {
      const permiso = await permisoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PERMISO.ESTADO_ACTUALIZADO(permiso.estado), datos: permiso });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new PermisoController();
