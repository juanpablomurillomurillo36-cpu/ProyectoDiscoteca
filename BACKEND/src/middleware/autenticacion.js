/**
 * middleware/autenticacion.js
 * ---------------------------------------------------------------------
 * Seguridad por defecto (constitucion, Principio III):
 *  - autenticar: exige "Authorization: Bearer <jwt>", verifica la firma y
 *    recarga de la BD el usuario, su rol y los permisos activos del rol.
 *  - exigirPermiso('modulo.accion'): 403 si el rol no tiene ese permiso.
 *  - exigirRol('Administrador'): 403 si el usuario no tiene ese rol.
 *
 * El token lo emite POST /api/v1/auth/login (spec 003); en desarrollo
 * tambien:  npm run token -- admin@discoteca.local
 */

const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const db = require('../config/database');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ESTADO } = require('../utils/constants');
const { UsuarioAutenticado } = require('../models/Usuario');

function leerToken(req) {
  const [tipo, token] = String(req.get('authorization') ?? '').split(' ');
  return tipo === 'Bearer' && token ? token : null;
}

async function autenticar(req, res, next) {
  try {
    const token = leerToken(req);
    if (token === null) {
      throw AppError.noAutenticado(MENSAJES.AUTH.TOKEN_REQUERIDO);
    }

    let carga;
    try {
      carga = jwt.verify(token, config.jwt.secreto);
    } catch {
      throw AppError.noAutenticado(MENSAJES.AUTH.TOKEN_INVALIDO);
    }

    // 003 FR-008: un token cerrado con logout ya no sirve.
    if (carga.jti) {
      const revocado = await db.obtenerUno('SELECT jti FROM tokens_revocados WHERE jti = ?', [carga.jti]);
      if (revocado !== null) {
        throw AppError.noAutenticado(MENSAJES.AUTH.SESION_CERRADA);
      }
    }

    const fila = await db.obtenerUno(
      `SELECT u.id_usuario, u.email, u.estado, u.primer_nombre, u.primer_apellido,
              r.id_rol, r.nombre_rol, r.estado AS estado_rol
       FROM usuarios u
       INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = ?`,
      [Number(carga.sub)]
    );

    if (fila === null || fila.estado !== ESTADO.ACTIVO) {
      throw AppError.noAutenticado(MENSAJES.AUTH.USUARIO_INACTIVO);
    }
    // RN-01 / FR-006: un rol inactivo no da acceso a ninguna funcionalidad.
    if (fila.estado_rol !== ESTADO.ACTIVO) {
      throw AppError.prohibido(MENSAJES.AUTH.ACCESO_DENEGADO);
    }

    const permisos = await db.ejecutar(
      `SELECT p.nombre_permiso
       FROM rol_permiso rp
       INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
       WHERE rp.roles_id_rol = ? AND p.estado = ?`,
      [fila.id_rol, ESTADO.ACTIVO]
    );

    req.usuario = new UsuarioAutenticado(
      fila.id_usuario,
      fila.email,
      `${fila.primer_nombre} ${fila.primer_apellido}`,
      fila.id_rol,
      fila.nombre_rol,
      permisos.map((p) => p.nombre_permiso)
    );
    req.sesion = { jti: carga.jti ?? null, expiraEn: carga.exp ? new Date(carga.exp * 1000) : null };
    next();
  } catch (error) {
    return next(error);
  }
}

/** RNF-SEG-04: cada operacion verifica en el servidor el permiso del rol. */
function exigirPermiso(nombrePermiso) {
  return function (req, res, next) {
    if (!req.usuario || !req.usuario.tienePermiso(nombrePermiso)) {
      return next(AppError.prohibido(MENSAJES.AUTH.ACCESO_DENEGADO));
    }
    next();
  };
}

/** 403 si el rol no tiene NINGUNO de los permisos (p. ej. ver plantillas para armar una campana). */
function exigirAlgunPermiso(...nombresPermiso) {
  return function (req, res, next) {
    if (!req.usuario || !nombresPermiso.some((p) => req.usuario.tienePermiso(p))) {
      return next(AppError.prohibido(MENSAJES.AUTH.ACCESO_DENEGADO));
    }
    next();
  };
}

function exigirRol(nombreRol, mensaje = MENSAJES.AUTH.ACCESO_DENEGADO) {
  return function (req, res, next) {
    if (!req.usuario || !req.usuario.tieneRol(nombreRol)) {
      return next(AppError.prohibido(mensaje));
    }
    next();
  };
}

/** Firma un token para un usuario (lo usaran el login de la spec 003, las pruebas y scripts/generarToken.js). */
function firmarToken(idUsuario) {
  // jwtid (jti) permite revocar este token concreto al cerrar sesion (003 FR-008).
  return jwt.sign({ sub: String(idUsuario) }, config.jwt.secreto, { expiresIn: config.jwt.expiraEn, jwtid: crypto.randomUUID() });
}

module.exports = { autenticar, exigirPermiso, exigirAlgunPermiso, exigirRol, firmarToken };
