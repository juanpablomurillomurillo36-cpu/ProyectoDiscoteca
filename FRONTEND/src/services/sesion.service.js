/**
 * services/sesion.service.js — spec 003 Gestión de acceso.
 * Login, sesión actual, logout, registro de clientes y recuperación de contraseña.
 * Guarda el JWT con api.almacen (sessionStorage); no toca el DOM.
 */
import { peticion, almacen } from './api.js';

/** Permisos del usuario autenticado (se llena con obtenerSesion). */
let usuarioActual = almacen.leerUsuario();

export const sesion = Object.freeze({
  hayToken: () => Boolean(almacen.leerToken()),
  get usuario() {
    return usuarioActual;
  },
  tienePermiso: (permiso) => Boolean(usuarioActual?.permisos?.includes(permiso)),
  tieneAlguno: (lista) => lista.some((p) => Boolean(usuarioActual?.permisos?.includes(p))),

  /** POST /auth/login → guarda el token y devuelve { usuario, pantallaInicial }. */
  async iniciar({ usuario, contrasena }) {
    const r = await peticion('POST', '/auth/login', { cuerpo: { usuario, contrasena }, publica: true });
    almacen.guardarToken(r.datos.token);
    usuarioActual = r.datos.usuario;
    almacen.guardarUsuario(usuarioActual);
    return { mensaje: r.mensaje, usuario: r.datos.usuario, pantallaInicial: r.datos.pantallaInicial };
  },

  /** GET /auth/sesion → usuario, rol y permisos vigentes (los recarga del servidor). */
  async obtener() {
    const r = await peticion('GET', '/auth/sesion');
    usuarioActual = r.datos;
    almacen.guardarUsuario(usuarioActual);
    return r.datos;
  },

  /** POST /auth/logout (revoca el token en el servidor) y limpia el almacenamiento. */
  async cerrar() {
    try {
      if (almacen.leerToken()) await peticion('POST', '/auth/logout');
    } finally {
      almacen.limpiar();
      usuarioActual = null;
    }
  },

  registrar: (datos) => peticion('POST', '/auth/registro', { cuerpo: datos, publica: true }),
  recuperar: (usuario) => peticion('POST', '/auth/recuperar', { cuerpo: { usuario }, publica: true }),
  restablecer: (datos) => peticion('POST', '/auth/restablecer', { cuerpo: datos, publica: true }),
  /** GET /auth/accesos: bitácora de inicios y cierres de sesión. */
  accesos: (query) => peticion('GET', '/auth/accesos', { query })
});
