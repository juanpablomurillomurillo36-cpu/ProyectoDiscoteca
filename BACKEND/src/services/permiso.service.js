/**
 * services/permiso.service.js
 * ---------------------------------------------------------------------
 * Reglas de negocio de permisos (spec 001):
 *  HU-06 registrar y listar (FR-008, FR-009)
 *  HU-08 cambiar estado     (FR-011, FR-012, RN-03)
 */

const db = require('../config/database');
const { Permiso } = require('../models/Permiso');
const bitacora = require('./bitacora.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { leerPaginacion, clausulaLimite } = require('../utils/paginacion');
const { ESTADO, ESTADOS, REGLAS_PERMISO, ROLES_SISTEMA, BITACORA } = require('../utils/constants');

class PermisoService {
  #camposCreacion = ['nombre', 'descripcion'];

  #columnas = 'id_permiso, nombre_permiso, descripcion, modulo, estado, fecha_creacion';

  #normalizar(datosCrudos) {
    const filtrados = formato.soloCamposPermitidos(datosCrudos, this.#camposCreacion);
    const limpios = {};
    // Solo se limpian los textos; un valor de otro tipo pasa tal cual para que la validacion lo rechace.
    if (Object.hasOwn(filtrados, 'nombre')) {
      limpios.nombre =
        typeof filtrados.nombre === 'string' ? formato.limpiarTexto(filtrados.nombre)?.toLowerCase() ?? null : filtrados.nombre;
    }
    if (Object.hasOwn(filtrados, 'descripcion')) {
      limpios.descripcion =
        typeof filtrados.descripcion === 'string' ? formato.limpiarTexto(filtrados.descripcion) : filtrados.descripcion;
    }
    return limpios;
  }

  #validarCreacion(datos) {
    const errores = new ColectorErrores();
    errores.exigirTexto('nombre', datos.nombre, {
      maximo: REGLAS_PERMISO.NOMBRE_MAXIMO,
      patron: REGLAS_PERMISO.PATRON_NOMBRE,
      ejemplo: 'modulo.accion, p. ej. ventas.crear'
    });
    errores.exigirTexto('descripcion', datos.descripcion, {
      requerido: false,
      maximo: REGLAS_PERMISO.DESCRIPCION_MAXIMO
    });
    errores.lanzarSiHay('No se pudo registrar el permiso porque hay datos invalidos.');
  }

  async #existeNombre(nombre) {
    const fila = await db.obtenerUno('SELECT 1 AS existe FROM permisos WHERE nombre_permiso = ?', [nombre]);
    return fila !== null;
  }

  // ------------------------------------------------------------------

  /** HU-06 · FR-008: registra un permiso activo con fecha de creacion. */
  async crear(datosCrudos, usuario) {
    const datos = this.#normalizar(datosCrudos);
    this.#validarCreacion(datos);

    if (await this.#existeNombre(datos.nombre)) {
      throw AppError.conflicto(MENSAJES.PERMISO.DUPLICADO);
    }

    const permiso = Permiso.desdeJSON({ ...datos, estado: ESTADO.ACTIVO, fechaCreacion: new Date() });
    const fila = permiso.aFilaBaseDatos();

    await db.conTransaccion(async (conexion) => {
      const [resultado] = await conexion.execute(
        `INSERT INTO permisos (nombre_permiso, descripcion, modulo, estado, fecha_creacion)
         VALUES (?, ?, ?, ?, ?)`,
        [fila.nombre_permiso, fila.descripcion, fila.modulo, fila.estado, fila.fecha_creacion]
      );
      permiso.id = resultado.insertId;

      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_PERMISOS,
        accion: BITACORA.CREAR,
        entidad: BITACORA.ENTIDAD_PERMISO,
        idEntidad: permiso.id,
        valorNuevo: { nombre: permiso.nombre, descripcion: permiso.descripcion, modulo: permiso.modulo }
      });
    });

    return this.obtenerPorId(permiso.id);
  }

  /** HU-06 · FR-009: lista paginada, filtrable por modulo, texto y estado. */
  async listar(filtros = {}) {
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    errores.lanzarSiHay();

    const paginacion = leerPaginacion(filtros);
    const condiciones = [];
    const parametros = [];

    const modulo = formato.limpiarTexto(filtros.modulo);
    if (modulo !== null) {
      condiciones.push('modulo = ?');
      parametros.push(modulo.toLowerCase());
    }
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) {
      condiciones.push('(nombre_permiso LIKE ? OR descripcion LIKE ?)');
      parametros.push(`%${texto}%`, `%${texto}%`);
    }
    if (filtros.estado) {
      condiciones.push('estado = ?');
      parametros.push(filtros.estado);
    }

    const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
    const filaTotal = await db.obtenerUno(`SELECT COUNT(*) AS total FROM permisos ${where}`, parametros);
    const filas = await db.ejecutar(
      `SELECT ${this.#columnas} FROM permisos ${where}
       ORDER BY modulo, nombre_permiso
       ${clausulaLimite(paginacion)}`,
      parametros
    );

    return {
      permisos: filas.map((fila) => Permiso.desdeFila(fila)),
      total: Number(filaTotal?.total ?? 0),
      pagina: paginacion.pagina,
      limite: paginacion.limite
    };
  }

  /** FR-009: modulos existentes con su cantidad de permisos (para filtrar). */
  async listarModulos() {
    const filas = await db.ejecutar(
      `SELECT modulo, COUNT(*) AS total, SUM(estado = ?) AS activos
       FROM permisos GROUP BY modulo ORDER BY modulo`,
      [ESTADO.ACTIVO]
    );
    return filas.map((fila) => ({ modulo: fila.modulo, total: Number(fila.total), activos: Number(fila.activos) }));
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${this.#columnas} FROM permisos WHERE id_permiso = ?`, [id]);
    if (fila === null) {
      throw AppError.noEncontrado(MENSAJES.PERMISO.NO_EXISTE(id));
    }
    return Permiso.desdeFila(fila);
  }

  /**
   * HU-08 · FR-011, FR-012, RN-03.
   * Un permiso asociado a algun rol no se inactiva. Al inactivarlo se
   * notifica por correo a los demas administradores.
   */
  async cambiarEstado(id, datosCrudos, usuario) {
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('estado', datosCrudos?.estado, ESTADOS);
    errores.lanzarSiHay();
    const estadoNuevo = datosCrudos.estado;

    const permiso = await this.obtenerPorId(id);
    if (permiso.estado === estadoNuevo) {
      throw AppError.reglaNegocio(MENSAJES.PERMISO.MISMO_ESTADO(estadoNuevo));
    }

    await db.conTransaccion(async (conexion) => {
      // Bloquea la fila: una asignacion simultanea (RolService usa FOR SHARE)
      // espera a que esta transaccion termine.
      await conexion.execute('SELECT id_permiso FROM permisos WHERE id_permiso = ? FOR UPDATE', [id]);

      if (estadoNuevo === ESTADO.INACTIVO) {
        const [[uso]] = await conexion.execute(
          'SELECT COUNT(*) AS roles FROM rol_permiso WHERE permisos_id_permisos = ?',
          [id]
        );
        if (Number(uso.roles) > 0) {
          throw AppError.reglaNegocio(MENSAJES.PERMISO.ASOCIADO(Number(uso.roles)));
        }
      }

      const estadoAnterior = permiso.estado;
      if (estadoNuevo === ESTADO.ACTIVO) permiso.activar();
      else permiso.inactivar();
      await conexion.execute('UPDATE permisos SET estado = ? WHERE id_permiso = ?', [permiso.aFilaBaseDatos().estado, id]);
      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_PERMISOS,
        accion: BITACORA.CAMBIAR_ESTADO,
        entidad: BITACORA.ENTIDAD_PERMISO,
        idEntidad: id,
        valorAnterior: { estado: estadoAnterior },
        valorNuevo: { estado: permiso.estado }
      });
    });

    if (estadoNuevo === ESTADO.INACTIVO) {
      await this.#notificarInactivacion(permiso, usuario);
    }

    return this.obtenerPorId(id);
  }

  /** FR-012: correo a los demas administradores activos (no bloquea la operacion). */
  async #notificarInactivacion(permiso, usuario) {
    const filas = await db.ejecutar(
      `SELECT u.email
       FROM usuarios u
       INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE r.nombre_rol = ? AND u.estado = ? AND u.id_usuario <> ?`,
      [ROLES_SISTEMA.ADMINISTRADOR, ESTADO.ACTIVO, usuario.id]
    );
    await notificador.enviar({
      para: filas.map((fila) => fila.email),
      asunto: MENSAJES.PERMISO.CORREO_INACTIVADO_ASUNTO(permiso.nombre),
      texto: MENSAJES.PERMISO.CORREO_INACTIVADO_TEXTO(permiso.nombre, usuario.nombreCompleto)
    });
  }
}

module.exports = new PermisoService();
