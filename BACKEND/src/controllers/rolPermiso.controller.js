/**
 * controllers/rolPermiso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad RolPermiso (models/RolPermiso.js -> services/rolPermiso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const rolPermisoService = require('../services/rolPermiso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class RolPermisoController {
  /** GET /roles/:id/permisos  (HU-07) */
  matrizPermisos = capturarAsync(async (req, res) => {
    const matriz = await rolPermisoService.matrizPermisos(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.ROL.MATRIZ, datos: matriz });
  });

  /** PUT /roles/:id/permisos  (HU-09) */
  asignarPermisos = capturarAsync(async (req, res) => {
    const resultado = await rolPermisoService.asignarPermisos(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.ROL.PERMISOS_ACTUALIZADOS, datos: resultado });
  });
}

module.exports = new RolPermisoController();
