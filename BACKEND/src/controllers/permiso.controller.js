/**
 * controllers/permiso.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Permiso (models/Permiso.js -> services/permiso.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const permisoService = require('../services/permiso.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class PermisoController {
  /** GET /permisos  (HU-06) */
  listar = capturarAsync(async (req, res) => {
    const { permisos, total, pagina, limite } = await permisoService.listar(req.query);
    return respuesta.exito(res, {
      mensaje: MENSAJES.EXITO.LISTA('permisos'),
      datos: permisos,
      meta: respuesta.construirMeta({ total, pagina, limite, devueltos: permisos.length })
    });
  });

  /** POST /permisos  (HU-06) */
  crear = capturarAsync(async (req, res) => {
    const permiso = await permisoService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/permisos/${permiso.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.PERMISO.REGISTRADO, datos: permiso });
  });

  /** GET /permisos/modulos  (HU-06) */
  modulos = capturarAsync(async (req, res) => {
    const modulos = await permisoService.listarModulos();
    return respuesta.exito(res, { mensaje: MENSAJES.PERMISO.MODULOS, datos: modulos });
  });

  /** GET /permisos/:id */
  obtener = capturarAsync(async (req, res) => {
    const permiso = await permisoService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Permiso'), datos: permiso });
  });

  /** PATCH /permisos/:id/estado  (HU-08) */
  cambiarEstado = capturarAsync(async (req, res) => {
    const permiso = await permisoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PERMISO.ESTADO_ACTUALIZADO(permiso.estado), datos: permiso });
  });
}

module.exports = new PermisoController();
