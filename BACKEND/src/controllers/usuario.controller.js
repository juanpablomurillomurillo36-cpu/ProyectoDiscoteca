/**
 * controllers/usuario.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Usuario (models/Usuario.js -> services/usuario.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const usuarioService = require('../services/usuario.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class UsuarioController {
  /** GET /usuarios  (HU-11) */
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await usuarioService.listar(req.query);
    const sinResultados = busqueda !== null && total === 0;
    return respuesta.listado(res, {
      mensaje: sinResultados ? MENSAJES.USUARIO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('usuarios'),
      datos,
      total,
      pagina,
      limite
    });
  });

  /** POST /usuarios  (HU-10) */
  crear = capturarAsync(async (req, res) => {
    const usuario = await usuarioService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/usuarios/${usuario.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.USUARIO.REGISTRADO, datos: usuario });
  });

  /** PATCH /usuarios/estado  (HU-13 masivo) */
  cambiarEstadoMasivo = capturarAsync(async (req, res) => {
    const resultado = await usuarioService.cambiarEstadoMasivo(req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ESTADO_MASIVO(resultado.exitosos, resultado.total), datos: resultado });
  });

  /** GET /usuarios/:id  (HU-11) */
  obtener = capturarAsync(async (req, res) => {
    const usuario = await usuarioService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Usuario'), datos: usuario });
  });

  /** PUT /usuarios/:id  (HU-12) */
  actualizar = capturarAsync(async (req, res) => {
    const usuario = await usuarioService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ACTUALIZADO, datos: usuario });
  });

  /** PATCH /usuarios/:id/estado  (HU-13) */
  cambiarEstado = capturarAsync(async (req, res) => {
    const usuario = await usuarioService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ESTADO_ACTUALIZADO(usuario.estado), datos: usuario });
  });

  /** POST /auth/login  (HU-15) */
  iniciarSesion = capturarAsync(async (req, res) => {
    const sesion = await usuarioService.iniciarSesion(req.body, contextoDe(req));
    return respuesta.exito(res, { mensaje: MENSAJES.AUTH.LOGIN_EXITOSO, datos: sesion });
  });

  /** GET /auth/sesion: datos del usuario del token (lo usa el frontend para armar el menu). */
  sesion = capturarAsync(async (req, res) => {
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Usuario'), datos: req.usuario });
  });

  /** GET /reportes/usuarios  (HU-14) */
  reporte = capturarAsync(async (req, res) => {
    const reporte = await usuarioService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.REPORTE, datos: reporte });
  });
}

module.exports = new UsuarioController();
