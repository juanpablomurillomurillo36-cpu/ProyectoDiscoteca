/**
 * controllers/usuario.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Usuario (models/Usuario.js -> services/usuario.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const usuarioService = require('../services/usuario.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class UsuarioController {
  /** GET /usuarios  (HU-11) */
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await usuarioService.listar(req.query);
      const sinResultados = busqueda !== null && total === 0;
      return respuesta.listado(res, {
        mensaje: sinResultados ? MENSAJES.USUARIO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('usuarios'),
        datos,
        total,
        pagina,
        limite
      });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /usuarios  (HU-10) */
  crear = async (req, res, next) => {
    try {
      const usuario = await usuarioService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/usuarios/${usuario.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.USUARIO.REGISTRADO, datos: usuario });
    } catch (error) {
      return next(error);
    }
  };

  /** PATCH /usuarios/estado  (HU-13 masivo) */
  cambiarEstadoMasivo = async (req, res, next) => {
    try {
      const resultado = await usuarioService.cambiarEstadoMasivo(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ESTADO_MASIVO(resultado.exitosos, resultado.total), datos: resultado });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /usuarios/:id  (HU-11) */
  obtener = async (req, res, next) => {
    try {
      const usuario = await usuarioService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Usuario'), datos: usuario });
    } catch (error) {
      return next(error);
    }
  };

  /** PUT /usuarios/:id  (HU-12) */
  actualizar = async (req, res, next) => {
    try {
      const usuario = await usuarioService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ACTUALIZADO, datos: usuario });
    } catch (error) {
      return next(error);
    }
  };

  /** PATCH /usuarios/:id/estado  (HU-13) */
  cambiarEstado = async (req, res, next) => {
    try {
      const usuario = await usuarioService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.ESTADO_ACTUALIZADO(usuario.estado), datos: usuario });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /auth/login  (HU-15) */
  iniciarSesion = async (req, res, next) => {
    try {
      const sesion = await usuarioService.iniciarSesion(req.body, contextoDe(req));
      return respuesta.exito(res, { mensaje: MENSAJES.AUTH.LOGIN_EXITOSO, datos: sesion });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /auth/sesion: datos del usuario del token (lo usa el frontend para armar el menu). */
  sesion = async (req, res, next) => {
    try {
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Usuario'), datos: req.usuario });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /reportes/usuarios  (HU-14) */
  reporte = async (req, res, next) => {
    try {
      const reporte = await usuarioService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.USUARIO.REPORTE, datos: reporte });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new UsuarioController();
