/**
 * models/RolPermiso.js
 * ---------------------------------------------------------------------
 * Asignacion de un permiso a un rol (spec 001, HU-07). Tabla `rol_permiso`,
 * llave (roles_id_rol, permisos_id_permisos).
 */

class RolPermiso {
  #idRol;
  #idPermiso;

  constructor({ idRol, idPermiso }) {
    this.#idRol = Number(idRol);
    this.#idPermiso = Number(idPermiso);
  }

  get idRol() {
    return this.#idRol;
  }

  get idPermiso() {
    return this.#idPermiso;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new RolPermiso({ idRol: fila.roles_id_rol, idPermiso: fila.permisos_id_permisos });
  }

  aFilaBaseDatos() {
    return { roles_id_rol: this.#idRol, permisos_id_permisos: this.#idPermiso };
  }
}

module.exports = { RolPermiso };
