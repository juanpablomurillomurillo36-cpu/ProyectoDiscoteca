/**
 * services/rolPermiso.service.js
 * ---------------------------------------------------------------------
 * Permisos asignados a cada rol (spec 001, HU-07, FR-005, FR-014). Tabla `rol_permiso`.
 * reemplazar() lo usa tambien rol.service al crear o editar un rol.
 */

const db = require('../config/database');
const { RolPermiso } = require('../models/RolPermiso');
const { Permiso } = require('../models/Permiso');
const bitacora = require('./bitacora.service');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { ESTADO, BITACORA } = require('../utils/constants');
const rolService = () => require('./rol.service'); // carga perezosa: rol.service depende de este

class RolPermisoService {
  /** RN-03: al menos un permiso y sin repetidos. */
  #validarPermisos(errores, permisos) {
    errores.exigirListaIds('permisos', permisos, { minimo: 1, mensajeMinimo: MENSAJES.ROL.SIN_PERMISOS });
  }

  /** HU-07 · FR-010: todos los permisos activos agrupados por modulo, con su marca de asignacion. */
  async matrizPermisos(id) {
    const rol = await rolService().obtenerPorId(id);
    const filas = await db.ejecutar(
      `SELECT p.id_permiso, p.nombre_permiso, p.descripcion, p.modulo, p.estado, p.fecha_creacion,
              (rp.roles_id_rol IS NOT NULL) AS asignado
       FROM permisos p
       LEFT JOIN rol_permiso rp ON rp.permisos_id_permisos = p.id_permiso AND rp.roles_id_rol = ?
       WHERE p.estado = ?
       ORDER BY p.modulo, p.nombre_permiso`,
      [id, ESTADO.ACTIVO]
    );

    const modulos = new Map();
    for (const fila of filas) {
      const permiso = Permiso.desdeFila(fila);
      if (!modulos.has(permiso.modulo)) modulos.set(permiso.modulo, []);
      modulos.get(permiso.modulo).push(permiso);
    }

    return {
      rol: { id: rol.id, nombre: rol.nombre, estado: rol.estado },
      totalAsignados: rol.totalPermisos,
      modulos: [...modulos.entries()].map(([modulo, permisos]) => ({ modulo, permisos }))
    };
  }

  /** HU-09 · FR-013, FR-014: reemplaza los permisos del rol y audita lo agregado y retirado. */
  async asignarPermisos(id, datosCrudos, usuario) {
    const errores = new ColectorErrores();
    this.#validarPermisos(errores, datosCrudos?.permisos);
    errores.lanzarSiHay('No se pudieron asociar los permisos porque hay datos invalidos.');
    const ids = datosCrudos.permisos.map(Number);

    const cambios = await db.conTransaccion(async (conexion) => {
      const rol = await rolService().obtenerParaEditar(conexion, id);
      const anterior = rol.aInstantanea();
      const permisos = await rolService().obtenerPermisosActivos(conexion, ids);
      const resultado = await this.reemplazar(conexion, rol, permisos);

      rol.marcarActualizado();
      await conexion.execute('UPDATE roles SET fecha_actualizacion = ? WHERE id_rol = ?', [rol.aFilaBaseDatos().fecha_actualizacion, id]);

      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_ROLES,
        accion: BITACORA.ASIGNAR_PERMISOS,
        entidad: BITACORA.ENTIDAD_ROL,
        idEntidad: id,
        valorAnterior: { permisos: anterior.permisos },
        valorNuevo: { permisos: rol.aInstantanea().permisos, ...resultado }
      });
      return resultado;
    });

    return { ...(await this.matrizPermisos(id)), ...cambios };
  }

  /**
   * Reemplaza los permisos del rol por "permisosNuevos" (decision D5).
   * Devuelve lo agregado y lo retirado para la bitacora (FR-014).
   * La PK compuesta de rol_permiso impide duplicados (HU-09 esc. 3).
   */
  async reemplazar(conexion, rol, permisosNuevos) {
    const actuales = rol.permisos ?? [];
    const idsActuales = new Set(actuales.map((p) => p.id));
    const idsNuevos = new Set(permisosNuevos.map((p) => p.id));

    const agregados = permisosNuevos.filter((p) => !idsActuales.has(p.id));
    const retirados = actuales.filter((p) => !idsNuevos.has(p.id));

    if (retirados.length > 0) {
      const marcadores = retirados.map(() => '?').join(', ');
      await conexion.execute(
        `DELETE FROM rol_permiso WHERE roles_id_rol = ? AND permisos_id_permisos IN (${marcadores})`,
        [rol.id, ...retirados.map((p) => p.id)]
      );
    }
    if (agregados.length > 0) {
      const filas = agregados.map((p) => new RolPermiso({ idRol: rol.id, idPermiso: p.id }).aFilaBaseDatos());
      const valores = filas.map(() => '(?, ?)').join(', ');
      await conexion.execute(
        `INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos) VALUES ${valores}`,
        filas.flatMap((f) => [f.roles_id_rol, f.permisos_id_permisos])
      );
    }

    rol.asignarPermisos(permisosNuevos);
    return {
      agregados: agregados.map((p) => p.aResumen()),
      retirados: retirados.map((p) => p.aResumen())
    };
  }
}

module.exports = new RolPermisoService();
