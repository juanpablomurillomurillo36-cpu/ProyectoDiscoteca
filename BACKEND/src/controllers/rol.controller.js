/**
 * controllers/rol.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Rol (models/Rol.js -> services/rol.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const rolService = require('../services/rol.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class RolController {
  /** GET /roles  (HU-02, HU-05) */
  listar = async (req, res, next) => {
    try {
      const { roles, total, pagina, limite, busqueda } = await rolService.listar(req.query);
      const sinResultados = busqueda !== null && total === 0;
      return respuesta.exito(res, {
        mensaje: sinResultados ? MENSAJES.ROL.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('roles'),
        datos: roles,
        meta: respuesta.construirMeta({ total, pagina, limite, devueltos: roles.length })
      });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /roles  (HU-01) */
  crear = async (req, res, next) => {
    try {
      const rol = await rolService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/roles/${rol.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.ROL.REGISTRADO, datos: rol });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /roles/:id  (HU-02) */
  obtener = async (req, res, next) => {
    try {
      const rol = await rolService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Rol'), datos: rol });
    } catch (error) {
      return next(error);
    }
  };

  /** PUT /roles/:id  (HU-03) */
  actualizar = async (req, res, next) => {
    try {
      const rol = await rolService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.ROL.ACTUALIZADO, datos: rol });
    } catch (error) {
      return next(error);
    }
  };

  /** PATCH /roles/:id/estado  (HU-04) */
  cambiarEstado = async (req, res, next) => {
    try {
      const rol = await rolService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.ROL.ESTADO_ACTUALIZADO(rol.estado), datos: rol });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new RolController();
