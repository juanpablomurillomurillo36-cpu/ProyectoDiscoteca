/**
 * controllers/rolPermiso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad RolPermiso (models/RolPermiso.js -> services/rolPermiso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const rolPermisoService = require('../services/rolPermiso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class RolPermisoController {
  /** GET /roles/:id/permisos  (HU-07) */
  matrizPermisos = async (req, res, next) => {
    try {
      const matriz = await rolPermisoService.matrizPermisos(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.ROL.MATRIZ, datos: matriz });
    } catch (error) {
      return next(error);
    }
  };

  /** PUT /roles/:id/permisos  (HU-09) */
  asignarPermisos = async (req, res, next) => {
    try {
      const resultado = await rolPermisoService.asignarPermisos(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.ROL.PERMISOS_ACTUALIZADOS, datos: resultado });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new RolPermisoController();
