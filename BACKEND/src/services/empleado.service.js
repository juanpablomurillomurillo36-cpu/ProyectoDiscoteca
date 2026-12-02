/**
 * services/empleado.service.js
 * ---------------------------------------------------------------------
 * Empleados (spec 011, HU-71..HU-75).
 * verificarActivo() lo usa la agenda (012, RN-18).
 * HistorialEmpleado = bitacora (entidad 'empleado', solo campos cambiados).
 */

const db = require('../config/database');
const { Empleado } = require('../models/Empleado');
const bitacora = require('./bitacora.service');
const usuarioService = require('./usuario.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADO, ESTADOS, REGLAS_EMPLEADO: R, REGLAS_CLIENTE, ROLES_SISTEMA, BITACORA } = require('../utils/constants');
const categoriaEmpleadoService = require('./categoriaEmpleado.service');

const COLUMNAS = 'e.*, ce.nombre AS nombre_categoria, u.nombre_usuario';
const DESDE = `empleados e INNER JOIN categoria_empleado ce ON ce.id_categoria_empleado = e.id_categoria_empleado
  LEFT JOIN usuarios u ON u.id_usuario = e.id_usuario`;

class EmpleadoService {
  #ordenes = {
    nombre: 'e.primer_nombre ASC, e.primer_apellido ASC',
    '-nombre': 'e.primer_nombre DESC',
    apellido: 'e.primer_apellido ASC, e.primer_nombre ASC',
    '-apellido': 'e.primer_apellido DESC',
    fechaIngreso: 'e.fecha_ingreso ASC',
    '-fechaIngreso': 'e.fecha_ingreso DESC'
  };

  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EMPLEADOS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ empleados (HU-71..HU-75)
  #normalizar(datosCrudos) {
    const datos = formato.soloCamposPermitidos(datosCrudos, Empleado.CAMPOS_EDITABLES);
    for (const [c, v] of Object.entries(datos)) if (typeof v === 'string') datos[c] = formato.limpiarTexto(v);
    if (typeof datos.correo === 'string') datos.correo = datos.correo.toLowerCase();
    if (typeof datos.tipoDocumento === 'string') datos.tipoDocumento = datos.tipoDocumento.toUpperCase();
    return datos;
  }

  #validar(e, datos, creando) {
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('tipoDocumento')) e.exigirValorDeLista('tipoDocumento', datos.tipoDocumento, R.TIPOS_DOCUMENTO, { requerido: false });
    if (hay('numeroDocumento')) e.exigirTexto('numeroDocumento', datos.numeroDocumento, { minimo: 5, maximo: 15, patron: REGLAS_CLIENTE.PATRON_DOCUMENTO, ejemplo: '1036555111' });
    if (hay('primerNombre')) e.exigirTexto('primerNombre', datos.primerNombre, { minimo: 2, maximo: 45 });
    if (hay('segundoNombre')) e.exigirTexto('segundoNombre', datos.segundoNombre, { requerido: false, maximo: 45 });
    if (hay('primerApellido')) e.exigirTexto('primerApellido', datos.primerApellido, { minimo: 2, maximo: 45 });
    if (hay('segundoApellido')) e.exigirTexto('segundoApellido', datos.segundoApellido, { requerido: false, maximo: 45 });
    if (hay('fechaNacimiento')) {
      e.exigirFecha('fechaNacimiento', datos.fechaNacimiento);
      if (!e.tieneError('fechaNacimiento') && fechas.edadEn(datos.fechaNacimiento) < REGLAS_CLIENTE.EDAD_MINIMA) e.agregar('fechaNacimiento', MENSAJES.EMPLEADO.MENOR_DE_EDAD);
    }
    if (hay('telefono')) e.exigirTexto('telefono', datos.telefono, { requerido: false, patron: REGLAS_CLIENTE.PATRON_TELEFONO, ejemplo: '10 digitos' });
    if (hay('correo')) e.exigirEmail('correo', datos.correo, { requerido: false, maximo: 100 });
    if (hay('direccion')) e.exigirTexto('direccion', datos.direccion, { requerido: false, maximo: 120 });
    if (hay('idCategoria')) e.exigirId('idCategoria', datos.idCategoria);
    if (hay('fechaIngreso')) {
      e.exigirFecha('fechaIngreso', datos.fechaIngreso);
      if (!e.tieneError('fechaIngreso') && datos.fechaIngreso > fechas.hoyISO()) e.agregar('fechaIngreso', MENSAJES.EMPLEADO.INGRESO_FUTURO);
    }
  }

  async #verificarDocumento(documento, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_empleado FROM empleados WHERE documento = ? AND id_empleado <> ?', [documento, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.EMPLEADO.DOCUMENTO_DUPLICADO);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE e.id_empleado = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.EMPLEADO.NO_EXISTE(id));
    return Empleado.desdeFila(filas[0]);
  }

  /** HU-71 · FR-005, FR-006: con `usuario: { nombreUsuario, contrasena, idRol }` se crea su usuario vinculado. */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    const e = new ColectorErrores();
    this.#validar(e, datos, true);
    if (datosCrudos?.aceptaDatos !== true) e.agregar('aceptaDatos', MENSAJES.EMPLEADO.SIN_AUTORIZACION);
    const pideUsuario = datosCrudos?.usuario !== undefined && datosCrudos.usuario !== null;
    if (pideUsuario && !datos.correo) e.agregar('correo', MENSAJES.EMPLEADO.CORREO_PARA_USUARIO);
    e.lanzarSiHay('No se pudo registrar el empleado porque hay datos invalidos.');

    await categoriaEmpleadoService.verificarAsignable(Number(datos.idCategoria));
    await this.#verificarDocumento(datos.numeroDocumento);
    const usuario = pideUsuario
      ? await usuarioService.prepararCreacion(
          {
            ...datosCrudos.usuario,
            primerNombre: datos.primerNombre,
            segundoNombre: datos.segundoNombre,
            primerApellido: datos.primerApellido,
            segundoApellido: datos.segundoApellido,
            correo: datos.correo,
            telefono: datos.telefono
          },
          { campoRaiz: 'usuario' }
        )
      : null;

    const empleado = new Empleado({ ...datos, aceptaDatos: true, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      if (usuario !== null) {
        await usuarioService.insertar(conexion, usuario, autor);
        empleado.idUsuario = usuario.id;
      }
      const f = empleado.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
      const [r] = await conexion.execute(`INSERT INTO empleados (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      empleado.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_EMPLEADO, empleado.id, null, { ...empleado.aInstantanea(), idUsuario: empleado.idUsuario });
    });
    return this.obtenerPorId(empleado.id);
  }

  /** HU-72 · FR-007: ?q (nombre, apellido, documento o id), ?categoria, ?estado, ?sort */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirId('categoria', filtros.categoria, { requerido: false });
    e.lanzarSiHay();
    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      const p = patronLike(texto);
      filtro.agregar(
        "(CONCAT_WS(' ', e.primer_nombre, e.segundo_nombre, e.primer_apellido, e.segundo_apellido) LIKE ? OR e.documento LIKE ? OR e.id_empleado = ?)",
        p,
        p,
        formato.aEnteroONulo(texto) ?? 0
      );
    }
    filtro.siHay(filtros.categoria, 'e.id_categoria_empleado = ?', Number(filtros.categoria));
    filtro.siHay(filtros.estado, 'e.estado = ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Empleado.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE e.id_empleado = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.EMPLEADO.NO_EXISTE(id));
    return Empleado.desdeFila(fila);
  }

  async obtenerDetalle(id) {
    const empleado = await this.obtenerPorId(id);
    const historial = await bitacora.listarPorEntidad(BITACORA.ENTIDAD_EMPLEADO, id);
    return { ...empleado.toJSON(), historial: historial.map((h) => h.toJSON()) };
  }

  /** HU-73 · FR-008 */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Empleado.CAMPOS_EDITABLES));
    const e = new ColectorErrores();
    this.#validar(e, datos, false);
    e.lanzarSiHay('No se pudo actualizar el empleado porque hay datos invalidos.');
    const actual = await this.obtenerPorId(id);
    if (Object.hasOwn(datos, 'idCategoria') && Number(datos.idCategoria) !== actual.idCategoria) await categoriaEmpleadoService.verificarAsignable(Number(datos.idCategoria));
    if (Object.hasOwn(datos, 'numeroDocumento')) await this.#verificarDocumento(datos.numeroDocumento, id);

    await db.conTransaccion(async (conexion) => {
      const empleado = await this.#obtenerParaEditar(conexion, id);
      const anterior = empleado.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) empleado.asignar(campo, valor);
      empleado.marcarActualizado();
      const f = empleado.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => !['id_usuario', 'acepta_datos', 'estado', 'fecha_creacion'].includes(c));
      await conexion.execute(`UPDATE empleados SET ${columnas.map((c) => `${c} = ?`).join(', ')} WHERE id_empleado = ?`, [...columnas.map((c) => f[c]), id]);
      const nuevo = empleado.aInstantanea();
      const cambiados = Object.keys(datos).filter((c) => anterior[c] !== nuevo[c]);
      await this.#bitacora(
        conexion,
        autor,
        BITACORA.ACTUALIZAR,
        BITACORA.ENTIDAD_EMPLEADO,
        id,
        Object.fromEntries(cambiados.map((c) => [c, anterior[c]])),
        Object.fromEntries(cambiados.map((c) => [c, nuevo[c]]))
      );
    });
    return this.obtenerDetalle(id);
  }

  /**
   * HU-74 · FR-009: inactiva tambien su usuario y lista sus turnos futuros.
   * Con `cancelarTurnos: true` esos turnos quedan cancelados (caso limite).
   */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    e.exigirBooleano('cancelarTurnos', datos?.cancelarTurnos, { requerido: false });
    e.lanzarSiHay();
    const turnos = await db.conTransaccion(async (conexion) => {
      const empleado = await this.#obtenerParaEditar(conexion, id);
      const anterior = empleado.estado;
      if (anterior === datos.estado) throw AppError.reglaNegocio(MENSAJES.EMPLEADO.MISMO_ESTADO(anterior));
      let afectados = [];
      if (datos.estado === ESTADO.INACTIVO) {
        if (empleado.idUsuario !== null) {
          const [admins] = await conexion.execute(
            `SELECT u.id_usuario FROM usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol
             WHERE r.nombre_rol = ? AND u.estado = 'activo' AND u.id_usuario <> ? FOR UPDATE`,
            [ROLES_SISTEMA.ADMINISTRADOR, empleado.idUsuario]
          );
          const [[propio]] = await conexion.execute('SELECT r.nombre_rol FROM usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol WHERE u.id_usuario = ?', [empleado.idUsuario]);
          if (propio?.nombre_rol === ROLES_SISTEMA.ADMINISTRADOR && admins.length === 0) throw AppError.reglaNegocio(MENSAJES.USUARIO.UNICO_ADMINISTRADOR);
          const usuario = await usuarioService.obtenerParaEditar(conexion, empleado.idUsuario);
          usuario.cambiarEstado(ESTADO.INACTIVO);
          usuario.marcarActualizado();
          await usuarioService.guardarEstado(conexion, usuario);
        }
        const [filas] = await conexion.execute(
          `SELECT id_agenda_empleado, fecha, hora_inicio, hora_fin, id_servicios, id_evento FROM agenda_empleado
           WHERE id_empleados = ? AND estado = 'programada' AND fecha >= CURDATE() ORDER BY fecha, hora_inicio`,
          [id]
        );
        afectados = filas.map((t) => ({
          id: t.id_agenda_empleado,
          fecha: fechas.aFechaISO(t.fecha),
          horaInicio: fechas.aHoraCorta(t.hora_inicio),
          horaFin: fechas.aHoraCorta(t.hora_fin),
          idServicio: t.id_servicios,
          idEvento: t.id_evento,
          estado: datos.cancelarTurnos ? 'cancelada' : 'programada'
        }));
        if (datos.cancelarTurnos && afectados.length > 0) {
          // Carga perezosa: agendaEmpleado.service depende de este service.
          const agendaEmpleadoService = require('./agendaEmpleado.service');
          await agendaEmpleadoService.cambiarEstadoDonde(
            conexion,
            `a.id_agenda_empleado IN (${afectados.map(() => '?').join(',')})`,
            afectados.map((t) => t.id),
            'cancelada'
          );
        }
      }
      empleado.cambiarEstado(datos.estado);
      empleado.marcarActualizado();
      const f = empleado.aFilaBaseDatos();
      await conexion.execute('UPDATE empleados SET estado = ?, fecha_actualizacion = ? WHERE id_empleado = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_EMPLEADO, id, { estado: anterior }, {
        estado: datos.estado,
        turnosAfectados: afectados.map((t) => t.id),
        turnosCancelados: Boolean(datos.cancelarTurnos)
      });
      return afectados;
    });
    const empleado = await this.obtenerDetalle(id);
    return {
      empleado,
      turnosAfectados: turnos,
      aviso: turnos.length > 0 && !datos.cancelarTurnos ? MENSAJES.EMPLEADO.TURNOS_AFECTADOS(turnos.length) : null
    };
  }

  /** RN-18: lo usa la agenda (012). */
  async verificarActivo(conexion, idEmpleado, campo = 'idEmpleado') {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE e.id_empleado = ? FOR SHARE`, [idEmpleado]);
    if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo, mensaje: MENSAJES.EMPLEADO.NO_EXISTE(idEmpleado) }]);
    const empleado = Empleado.desdeFila(filas[0]);
    if (!empleado.estaActivo()) throw AppError.reglaNegocio(MENSAJES.EMPLEADO.INACTIVO);
    return empleado;
  }

  /** HU-75 · FR-010 */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirId('categoria', filtros.categoria, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.categoria, 'e.id_categoria_empleado = ?', Number(filtros.categoria));
    filtro.siHay(filtros.estado, 'e.estado = ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY ce.nombre, e.primer_nombre`, filtro.parametros);
    const empleados = filas.map((f) => Empleado.desdeFila(f));
    const porCategoria = new Map();
    for (const emp of empleados) {
      const j = emp.toJSON();
      if (!porCategoria.has(j.categoria.id)) porCategoria.set(j.categoria.id, { idCategoria: j.categoria.id, categoria: j.categoria.nombre, total: 0, activos: 0, inactivos: 0 });
      const g = porCategoria.get(j.categoria.id);
      g.total += 1;
      if (emp.estaActivo()) g.activos += 1;
      else g.inactivos += 1;
    }
    return {
      total: empleados.length,
      totalesPorCategoria: [...porCategoria.values()],
      empleados: empleados.map((emp) => {
        const j = emp.toJSON();
        return { id: j.id, nombreCompleto: j.nombreCompleto, numeroDocumento: j.numeroDocumento, categoria: j.categoria.nombre, fechaIngreso: j.fechaIngreso, estado: j.estado };
      })
    };
  }
}

module.exports = new EmpleadoService();
