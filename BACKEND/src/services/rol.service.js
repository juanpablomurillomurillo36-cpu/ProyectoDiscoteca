/**
 * services/rol.service.js
 * ---------------------------------------------------------------------
 * Reglas de negocio de roles (spec 001):
 *  HU-01 registrar          (FR-001, FR-013, RN-03)
 *  HU-02 / HU-05 consultar  (FR-002, FR-007)
 *  HU-03 actualizar         (FR-003, FR-004)
 *  HU-04 cambiar estado     (FR-005, FR-006, RN-04)
 *  HU-07 matriz de permisos (FR-010)
 *  HU-09 asociar permisos   (FR-013, FR-014, RN-03)
 * Todo cambio se registra en la bitacora dentro de la misma transaccion.
 */

const db = require('../config/database');
const { Rol } = require('../models/Rol');
const { Permiso } = require('../models/Permiso');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { leerPaginacion, clausulaLimite } = require('../utils/paginacion');
const { ESTADO, ESTADOS, REGLAS_ROL, BITACORA } = require('../utils/constants');
const rolPermisoService = require('./rolPermiso.service');

class RolService {
  #camposPermitidos = ['nombre', 'descripcion', 'permisos'];

  /** Columnas de `sort` -> SQL. Lista blanca: nunca se concatena lo que envia el cliente. */
  #ordenes = {
    nombre: 'r.nombre_rol ASC',
    '-nombre': 'r.nombre_rol DESC',
    estado: 'r.estado ASC, r.nombre_rol ASC',
    '-estado': 'r.estado DESC, r.nombre_rol ASC'
  };

  #columnasListado = `
    r.id_rol, r.nombre_rol, r.descripcion, r.estado, r.es_base, r.fecha_creacion, r.fecha_actualizacion,
    (SELECT COUNT(*) FROM rol_permiso rp WHERE rp.roles_id_rol = r.id_rol) AS total_permisos,
    (SELECT COUNT(*) FROM usuarios u WHERE u.id_rol = r.id_rol) AS total_usuarios
  `;

  // ---------------------------------------------------------------- privados

  #normalizar(datosCrudos) {
    const filtrados = formato.soloCamposPermitidos(datosCrudos, this.#camposPermitidos);
    const limpios = {};
    // Solo se limpian los textos; un valor de otro tipo pasa tal cual para que la validacion lo rechace.
    if (Object.hasOwn(filtrados, 'nombre')) {
      limpios.nombre = typeof filtrados.nombre === 'string' ? formato.limpiarTexto(filtrados.nombre) : filtrados.nombre;
    }
    if (Object.hasOwn(filtrados, 'descripcion')) {
      limpios.descripcion =
        typeof filtrados.descripcion === 'string' ? formato.limpiarTexto(filtrados.descripcion) : filtrados.descripcion;
    }
    if (Object.hasOwn(filtrados, 'permisos')) {
      limpios.permisos = filtrados.permisos;
    }
    return limpios;
  }

  #validarNombre(errores, nombre) {
    errores.exigirTexto('nombre', nombre, { minimo: REGLAS_ROL.NOMBRE_MINIMO, maximo: REGLAS_ROL.NOMBRE_MAXIMO });
  }

  #validarDescripcion(errores, descripcion) {
    errores.exigirTexto('descripcion', descripcion, { requerido: false, maximo: REGLAS_ROL.DESCRIPCION_MAXIMO });
  }

  /** RN-03: al menos un permiso y sin repetidos. */
  #validarPermisos(errores, permisos) {
    errores.exigirListaIds('permisos', permisos, { minimo: 1, mensajeMinimo: MENSAJES.ROL.SIN_PERMISOS });
  }

  #validarCreacion(datos) {
    const errores = new ColectorErrores();
    this.#validarNombre(errores, datos.nombre);
    this.#validarDescripcion(errores, datos.descripcion);
    this.#validarPermisos(errores, datos.permisos);
    errores.lanzarSiHay('No se pudo registrar el rol porque hay datos invalidos.');
  }

  #validarActualizacion(datos) {
    if (formato.estaVacio(datos)) {
      throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(this.#camposPermitidos));
    }
    const errores = new ColectorErrores();
    if (Object.hasOwn(datos, 'nombre')) this.#validarNombre(errores, datos.nombre);
    if (Object.hasOwn(datos, 'descripcion')) this.#validarDescripcion(errores, datos.descripcion);
    if (Object.hasOwn(datos, 'permisos')) this.#validarPermisos(errores, datos.permisos);
    errores.lanzarSiHay('No se pudo actualizar el rol porque hay datos invalidos.');
  }

  /** FR-001: nombre unico sin distinguir mayusculas (la colacion _ci lo garantiza). */
  async #verificarNombreDisponible(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_rol FROM roles WHERE nombre_rol = ? AND id_rol <> ?', [nombre, idExcluido]);
    if (fila !== null) {
      throw AppError.conflicto(MENSAJES.ROL.DUPLICADO);
    }
  }

  /**
   * FR-013: solo se asocian permisos que existen y estan activos.
   * FOR SHARE impide que otro administrador los inactive mientras tanto.
   * @returns {Promise<Permiso[]>}
   */
  async obtenerPermisosActivos(conexion, ids) {
    const marcadores = ids.map(() => '?').join(', ');
    const [filas] = await conexion.execute(
      `SELECT id_permiso, nombre_permiso, descripcion, modulo, estado, fecha_creacion
       FROM permisos WHERE id_permiso IN (${marcadores}) FOR SHARE`,
      ids
    );
    const porId = new Map(filas.map((fila) => [fila.id_permiso, fila]));
    const detalles = [];
    for (const id of ids) {
      const fila = porId.get(id);
      if (!fila) detalles.push({ campo: 'permisos', mensaje: MENSAJES.ROL.PERMISO_NO_EXISTE(id) });
      else if (fila.estado !== ESTADO.ACTIVO) detalles.push({ campo: 'permisos', mensaje: MENSAJES.ROL.PERMISO_INACTIVO(id) });
    }
    if (detalles.length > 0) {
      throw AppError.validacion(MENSAJES.ROL.PERMISOS_INVALIDOS, detalles);
    }
    return filas.map((fila) => Permiso.desdeFila(fila));
  }

  async #cargarPermisos(rol, conexion = null) {
    const sql = `SELECT p.id_permiso, p.nombre_permiso, p.descripcion, p.modulo, p.estado, p.fecha_creacion
                 FROM rol_permiso rp
                 INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
                 WHERE rp.roles_id_rol = ?
                 ORDER BY p.modulo, p.nombre_permiso`;
    const filas = conexion ? (await conexion.execute(sql, [rol.id]))[0] : await db.ejecutar(sql, [rol.id]);
    return rol.asignarPermisos(filas.map((fila) => Permiso.desdeFila(fila)));
  }

  /** Lee el rol bloqueando su fila para que dos ediciones simultaneas se apliquen en orden. */
  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(
      `SELECT id_rol, nombre_rol, descripcion, estado, es_base, fecha_creacion, fecha_actualizacion
       FROM roles WHERE id_rol = ? FOR UPDATE`,
      [id]
    );
    if (filas.length === 0) {
      throw AppError.noEncontrado(MENSAJES.ROL.NO_EXISTE(id));
    }
    return this.#cargarPermisos(Rol.desdeFila(filas[0]), conexion);
  }

  // ---------------------------------------------------------------- publicos
  /** HU-01 · FR-001, FR-013 */
  async crear(datosCrudos, usuario) {
    const datos = this.#normalizar(datosCrudos);
    this.#validarCreacion(datos);
    await this.#verificarNombreDisponible(datos.nombre);

    const rol = Rol.desdeJSON({ nombre: datos.nombre, descripcion: datos.descripcion, fechaCreacion: new Date() });
    const ids = datos.permisos.map(Number);

    await db.conTransaccion(async (conexion) => {
      const permisos = await this.obtenerPermisosActivos(conexion, ids);
      const fila = rol.aFilaBaseDatos();
      const [resultado] = await conexion.execute(
        `INSERT INTO roles (nombre_rol, descripcion, estado, es_base, fecha_creacion)
         VALUES (?, ?, ?, ?, ?)`,
        [fila.nombre_rol, fila.descripcion, fila.estado, fila.es_base, fila.fecha_creacion]
      );
      rol.id = resultado.insertId;
      rol.asignarPermisos([]);
      await rolPermisoService.reemplazar(conexion, rol, permisos);

      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_ROLES,
        accion: BITACORA.CREAR,
        entidad: BITACORA.ENTIDAD_ROL,
        idEntidad: rol.id,
        valorNuevo: rol.aInstantanea()
      });
    });

    return this.obtenerPorId(rol.id);
  }

  /** HU-02 / HU-05 · FR-002, FR-007: ?q, ?estado, ?sort, ?page, ?limit */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('sort', sort, REGLAS_ROL.ORDENES);
    errores.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    errores.lanzarSiHay();

    const paginacion = leerPaginacion(filtros);
    const condiciones = [];
    const parametros = [];

    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) {
      condiciones.push('r.nombre_rol LIKE ?');
      parametros.push(`%${texto}%`);
    }
    if (filtros.estado) {
      condiciones.push('r.estado = ?');
      parametros.push(filtros.estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const filaTotal = await db.obtenerUno(`SELECT COUNT(*) AS total FROM roles r ${where}`, parametros);
    const filas = await db.ejecutar(
      `SELECT ${this.#columnasListado} FROM roles r ${where}
       ORDER BY ${this.#ordenes[sort]}
       ${clausulaLimite(paginacion)}`,
      parametros
    );

    return {
      roles: filas.map((fila) => Rol.desdeFila(fila)),
      total: Number(filaTotal?.total ?? 0),
      pagina: paginacion.pagina,
      limite: paginacion.limite,
      busqueda: texto
    };
  }

  /** HU-02 · FR-002: detalle con fechas y permisos. */
  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${this.#columnasListado} FROM roles r WHERE r.id_rol = ?`, [id]);
    if (fila === null) {
      throw AppError.noEncontrado(MENSAJES.ROL.NO_EXISTE(id));
    }
    return this.#cargarPermisos(Rol.desdeFila(fila));
  }

  /** HU-03 · FR-003, FR-004: actualizacion parcial de nombre, descripcion y permisos. */
  async actualizar(id, datosCrudos, usuario) {
    const datos = this.#normalizar(datosCrudos);
    this.#validarActualizacion(datos);

    await db.conTransaccion(async (conexion) => {
      const rol = await this.obtenerParaEditar(conexion, id); // 404 si no existe
      if (Object.hasOwn(datos, 'nombre')) {
        await this.#verificarNombreDisponible(datos.nombre, id);
      }
      const anterior = rol.aInstantanea();

      if (Object.hasOwn(datos, 'nombre')) rol.nombre = datos.nombre;
      if (Object.hasOwn(datos, 'descripcion')) rol.descripcion = datos.descripcion;
      rol.marcarActualizado();

      const fila = rol.aFilaBaseDatos();
      await conexion.execute('UPDATE roles SET nombre_rol = ?, descripcion = ?, fecha_actualizacion = ? WHERE id_rol = ?', [
        fila.nombre_rol,
        fila.descripcion,
        fila.fecha_actualizacion,
        id
      ]);

      let cambios = null;
      if (Object.hasOwn(datos, 'permisos')) {
        const permisos = await this.obtenerPermisosActivos(conexion, datos.permisos.map(Number));
        cambios = await rolPermisoService.reemplazar(conexion, rol, permisos);
      }

      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_ROLES,
        accion: BITACORA.ACTUALIZAR,
        entidad: BITACORA.ENTIDAD_ROL,
        idEntidad: id,
        valorAnterior: anterior,
        valorNuevo: { ...rol.aInstantanea(), ...(cambios ?? {}) }
      });
    });

    return this.obtenerPorId(id);
  }

  /** HU-04 · FR-005, FR-006, RN-04 */
  async cambiarEstado(id, datosCrudos, usuario) {
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('estado', datosCrudos?.estado, ESTADOS);
    errores.lanzarSiHay();
    const estadoNuevo = datosCrudos.estado;

    await db.conTransaccion(async (conexion) => {
      const rol = await this.obtenerParaEditar(conexion, id);
      const estadoAnterior = rol.estado;

      if (estadoAnterior === estadoNuevo) {
        throw AppError.reglaNegocio(MENSAJES.ROL.MISMO_ESTADO(estadoNuevo));
      }

      if (estadoNuevo === ESTADO.INACTIVO) {
        if (rol.esBase) {
          throw AppError.reglaNegocio(MENSAJES.ROL.ES_BASE);
        }
        const [[uso]] = await conexion.execute('SELECT COUNT(*) AS activos FROM usuarios WHERE id_rol = ? AND estado = ?', [
          id,
          ESTADO.ACTIVO
        ]);
        if (Number(uso.activos) > 0) {
          throw AppError.reglaNegocio(MENSAJES.ROL.TIENE_USUARIOS(Number(uso.activos)));
        }
        rol.inactivar();
      } else {
        rol.activar();
      }
      rol.marcarActualizado();

      const fila = rol.aFilaBaseDatos();
      await conexion.execute('UPDATE roles SET estado = ?, fecha_actualizacion = ? WHERE id_rol = ?', [
        fila.estado,
        fila.fecha_actualizacion,
        id
      ]);

      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_ROLES,
        accion: BITACORA.CAMBIAR_ESTADO,
        entidad: BITACORA.ENTIDAD_ROL,
        idEntidad: id,
        valorAnterior: { estado: estadoAnterior },
        valorNuevo: { estado: rol.estado }
      });
    });

    return this.obtenerPorId(id);
  }
}

module.exports = new RolService();
