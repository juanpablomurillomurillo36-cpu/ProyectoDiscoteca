/**
 * utils/permisosEfectivos.js
 * ---------------------------------------------------------------------
 * Acciones que puede hacer un rol (2026-12-05).
 * Un permiso es una ACCION (modulo.accion, la que revisan las rutas) o un
 * PAQUETE creado por el administrador que agrupa acciones (tabla permiso_accion).
 * El rol puede hacer sus acciones directas mas las de sus paquetes; un paquete
 * o una accion inactivos no conceden nada.
 */

const db = require('../config/database');
const { ESTADO } = require('./constants');

const SQL = `
  SELECT p.nombre_permiso AS nombre
  FROM rol_permiso rp
  INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
  WHERE rp.roles_id_rol = ? AND p.estado = ? AND p.tipo = 'accion'
  UNION
  SELECT a.nombre_permiso AS nombre
  FROM rol_permiso rp
  INNER JOIN permisos paquete ON paquete.id_permiso = rp.permisos_id_permisos
  INNER JOIN permiso_accion pa ON pa.id_permiso = paquete.id_permiso
  INNER JOIN permisos a ON a.id_permiso = pa.id_accion
  WHERE rp.roles_id_rol = ? AND paquete.estado = ? AND paquete.tipo = 'paquete' AND a.estado = ?
  ORDER BY nombre`;

/** Nombres de las acciones (modulo.accion) que concede el rol, sin repetidos. */
async function accionesDelRol(idRol) {
  const filas = await db.ejecutar(SQL, [idRol, ESTADO.ACTIVO, idRol, ESTADO.ACTIVO, ESTADO.ACTIVO]);
  return filas.map((fila) => fila.nombre);
}

module.exports = { accionesDelRol };
