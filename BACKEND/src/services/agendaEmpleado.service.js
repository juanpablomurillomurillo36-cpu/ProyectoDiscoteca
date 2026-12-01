/**
 * services/agendaEmpleado.service.js
 * ---------------------------------------------------------------------
 * Agenda de empleados (spec 012):
 *  HU-76 programar   (FR-001..FR-003, RN-19, RN-20)
 *  HU-77 consultar   (FR-004)
 *  HU-78 actualizar  (FR-005)
 *  HU-79 estado      (FR-006)
 *  HU-80 reporte     (FR-007)
 * Los cruces se validan con la fila del empleado bloqueada (FOR UPDATE):
 * dos programaciones simultaneas del mismo empleado se aplican en orden (SC-001).
 * verificarSinCruce() lo reutiliza la agenda de eventos (015).
 *
 * Indicador de desempeno (spec 020)
 */

const db = require('../config/database');
const { AgendaEmpleado } = require('../models/AgendaEmpleado');
const bitacora = require('./bitacora.service');
const empleadoService = require('./empleado.service');
const servicioService = require('./servicio.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { PERMISOS, REGLAS_AGENDA: R, BITACORA } = require('../utils/constants');
const { rangoIndicador } = require('../utils/indicadores');

const COLUMNAS = `a.*, CONCAT_WS(' ', e.primer_nombre, e.primer_apellido) AS nombre_empleado, s.nombre AS nombre_servicio`;
const DESDE = `agenda_empleado a INNER JOIN empleados e ON e.id_empleado = a.id_empleados LEFT JOIN servicios s ON s.id_servicio = a.id_servicios`;
const INICIO_SQL = 'TIMESTAMP(a.fecha, a.hora_inicio)';
const FIN_SQL = 'TIMESTAMP(IF(a.hora_fin <= a.hora_inicio, a.fecha + INTERVAL 1 DAY, a.fecha), a.hora_fin)';

class AgendaEmpleadoService {
  // ---------------------------------------------------------------- privados
  /** RN-20: id del empleado vinculado al usuario, o null. */
  async #empleadoDelUsuario(usuario) {
    const fila = await db.obtenerUno('SELECT id_empleado FROM empleados WHERE id_usuario = ?', [usuario.id]);
    return fila?.id_empleado ?? null;
  }

  #gestionaTodas(usuario) {
    return usuario.tienePermiso(PERMISOS.AGENDA_EMPLEADOS_TODAS);
  }

  /** RN-20: un Empleado solo actua sobre su propia agenda. */
  async #verificarAlcance(usuario, idEmpleado) {
    if (this.#gestionaTodas(usuario)) return;
    const propio = await this.#empleadoDelUsuario(usuario);
    if (propio === null) throw AppError.prohibido(MENSAJES.AGENDA.SIN_EMPLEADO);
    if (Number(idEmpleado) !== propio) throw AppError.prohibido(MENSAJES.AGENDA.SOLO_PROPIA);
  }

  #validarHorario(e, inicio, fin) {
    e.exigirFechaHora('inicio', inicio);
    e.exigirFechaHora('fin', fin);
    if (!e.tieneError('inicio') && !e.tieneError('fin')) {
      const error = AgendaEmpleado.errorDeHorario(inicio, fin);
      if (error !== null) e.agregar('fin', MENSAJES.AGENDA[error]);
    }
  }

  #limpiar(valor) {
    return typeof valor === 'string' ? formato.limpiarTexto(valor) : valor;
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE a.id_agenda_empleado = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.AGENDA.NO_EXISTE(id));
    return AgendaEmpleado.desdeFila(filas[0]);
  }

  /** Guarda el estado y la fecha de actualizacion leidos del objeto AgendaEmpleado. */
  async #guardarEstado(conexion, actividad) {
    const f = actividad.aFilaBaseDatos();
    await conexion.execute('UPDATE agenda_empleado SET estado = ?, fecha_actualizacion = ? WHERE id_agenda_empleado = ?', [
      f.estado,
      f.fecha_actualizacion,
      actividad.id
    ]);
  }

  /**
   * Cambia el estado de todas las actividades que cumplen la condicion (cascadas
   * de eventos, agenda de eventos y empleados). Cada fila se instancia como
   * AgendaEmpleado antes de guardarse. La condicion usa el alias `a`.
   * @returns {Promise<AgendaEmpleado[]>} Las actividades modificadas.
   */
  async cambiarEstadoDonde(conexion, condicion, parametros, estado) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE ${condicion} FOR UPDATE`, parametros);
    const actividades = filas.map((fila) => AgendaEmpleado.desdeFila(fila));
    for (const actividad of actividades) {
      actividad.cambiarEstado(estado);
      actividad.marcarActualizado();
      await this.#guardarEstado(conexion, actividad);
    }
    return actividades;
  }

  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_AGENDA_EMPLEADOS,
      accion,
      entidad: BITACORA.ENTIDAD_AGENDA_EMPLEADO,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  // ---------------------------------------------------------------- publicos
  /**
   * RN-19: bloquea al empleado y rechaza (409) una actividad no cancelada que se cruce.
   * @param {Date} inicio @param {Date} fin
   */
  async verificarSinCruce(conexion, idEmpleado, inicio, fin, idExcluido = 0) {
    await conexion.execute('SELECT id_empleado FROM empleados WHERE id_empleado = ? FOR UPDATE', [idEmpleado]);
    const [filas] = await conexion.execute(
      `SELECT ${COLUMNAS} FROM ${DESDE}
       WHERE a.id_empleados = ? AND a.estado <> 'cancelada' AND a.id_agenda_empleado <> ?
         AND ${INICIO_SQL} < ? AND ${FIN_SQL} > ?
       LIMIT 1`,
      [idEmpleado, idExcluido, fechas.aFechaHoraMySQL(fin), fechas.aFechaHoraMySQL(inicio)]
    );
    if (filas.length > 0) {
      const otra = AgendaEmpleado.desdeFila(filas[0]).toJSON();
      throw AppError.reglaNegocio(MENSAJES.AGENDA.CRUCE(otra.titulo ?? 'sin titulo', otra.inicio.replace('T', ' '), otra.fin.replace('T', ' ')));
    }
  }

  /** Inserta una actividad dentro de la transaccion del llamador (la usa tambien la 015). */
  async insertar(conexion, actividad, autor) {
    await empleadoService.verificarActivo(conexion, actividad.idEmpleado);
    if (actividad.idServicio !== null) await servicioService.verificarActivo(conexion, actividad.idServicio);
    await this.verificarSinCruce(conexion, actividad.idEmpleado, actividad.inicio, actividad.fin);
    const f = actividad.aFilaBaseDatos();
    const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
    const [r] = await conexion.execute(
      `INSERT INTO agenda_empleado (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`,
      columnas.map((c) => f[c])
    );
    actividad.id = r.insertId;
    await this.#bitacora(conexion, autor, BITACORA.CREAR, actividad.id, null, actividad.aInstantanea());
    return actividad;
  }

  /** HU-76 · FR-001..FR-003 */
  async programar(datos, autor) {
    const titulo = this.#limpiar(datos?.titulo);
    const descripcion = this.#limpiar(datos?.descripcion);
    const e = new ColectorErrores();
    e.exigirId('idEmpleado', datos?.idEmpleado, { requerido: this.#gestionaTodas(autor) });
    e.exigirId('idServicio', datos?.idServicio, { requerido: false });
    e.exigirTexto('titulo', titulo, { minimo: 3, maximo: 80 });
    e.exigirTexto('descripcion', descripcion, { requerido: false, maximo: 300 });
    this.#validarHorario(e, datos?.inicio, datos?.fin);
    e.lanzarSiHay('No se pudo programar la actividad porque hay datos invalidos.');

    const idEmpleado = datos.idEmpleado ?? (await this.#empleadoDelUsuario(autor));
    await this.#verificarAlcance(autor, idEmpleado);

    const actividad = new AgendaEmpleado({
      idEmpleado,
      idServicio: datos.idServicio ?? null,
      inicio: datos.inicio,
      fin: datos.fin,
      titulo,
      descripcion: descripcion ?? null,
      fechaCreacion: new Date()
    });
    await db.conTransaccion((conexion) => this.insertar(conexion, actividad, autor));
    return this.obtenerPorId(actividad.id, autor);
  }

  /** Rango de fechas de la vista de calendario (dia, semana de lunes a domingo, mes). */
  #rangoDeVista(vista, fecha) {
    if (!vista || vista === 'lista' || !fecha) return null;
    if (vista === 'dia') return { desde: fecha, hasta: fecha };
    if (vista === 'semana') {
      const [a, m, d] = fecha.split('-').map(Number);
      const dia = new Date(a, m - 1, d).getDay(); // 0 domingo
      const lunes = fechas.sumarDias(fecha, dia === 0 ? -6 : 1 - dia);
      return { desde: lunes, hasta: fechas.sumarDias(lunes, 6) };
    }
    const [a, m] = fecha.split('-').map(Number);
    return { desde: `${fecha.slice(0, 7)}-01`, hasta: fechas.aFechaISO(new Date(a, m, 0)) };
  }

  /** HU-77 · FR-004: ?empleado&servicio&estado&q (titulo)&desde&hasta | ?vista&fecha */
  async listar(filtros = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirId('empleado', filtros.empleado, { requerido: false });
    e.exigirId('servicio', filtros.servicio, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirValorDeLista('vista', filtros.vista, R.VISTAS, { requerido: false });
    e.exigirFecha('fecha', filtros.fecha, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    // RN-20: el Empleado solo ve su agenda.
    if (!this.#gestionaTodas(usuario)) {
      const propio = await this.#empleadoDelUsuario(usuario);
      if (propio === null) throw AppError.prohibido(MENSAJES.AGENDA.SIN_EMPLEADO);
      filtro.agregar('a.id_empleados = ?', propio);
    } else {
      filtro.siHay(filtros.empleado, 'a.id_empleados = ?', Number(filtros.empleado));
    }
    filtro.siHay(filtros.servicio, 'a.id_servicios = ?', Number(filtros.servicio));
    filtro.siHay(filtros.estado, 'a.estado = ?');
    const titulo = formato.limpiarTexto(filtros.q);
    filtro.siHay(titulo, 'a.titulo LIKE ?', patronLike(titulo));
    const rango = this.#rangoDeVista(filtros.vista, filtros.fecha) ?? { desde: filtros.desde, hasta: filtros.hasta };
    filtro.siHay(rango.desde, 'a.fecha >= ?');
    filtro.siHay(rango.hasta, 'a.fecha <= ?');

    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: 'a.fecha ASC, a.hora_inicio ASC', query: { ...filtros, limit: filtros.limit ?? 100 } });
    return { ...pagina, datos: pagina.filas.map((f) => AgendaEmpleado.desdeFila(f)), rango: { desde: rango.desde ?? null, hasta: rango.hasta ?? null } };
  }

  async obtenerPorId(id, usuario) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE a.id_agenda_empleado = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.AGENDA.NO_EXISTE(id));
    const actividad = AgendaEmpleado.desdeFila(fila);
    if (usuario) await this.#verificarAlcance(usuario, actividad.idEmpleado);
    return actividad;
  }

  /** HU-78 · FR-005: solo actividades pendientes, sin cruces. */
  async actualizar(id, datos, autor) {
    const campos = formato.soloCamposPermitidos(datos, ['titulo', 'descripcion', 'inicio', 'fin', 'idServicio']);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['titulo', 'descripcion', 'inicio', 'fin', 'idServicio']));
    if (Object.hasOwn(campos, 'titulo')) campos.titulo = this.#limpiar(campos.titulo);
    if (Object.hasOwn(campos, 'descripcion')) campos.descripcion = this.#limpiar(campos.descripcion);
    const e = new ColectorErrores();
    if (Object.hasOwn(campos, 'titulo')) e.exigirTexto('titulo', campos.titulo, { minimo: 3, maximo: 80 });
    if (Object.hasOwn(campos, 'descripcion')) e.exigirTexto('descripcion', campos.descripcion, { requerido: false, maximo: 300 });
    if (Object.hasOwn(campos, 'idServicio') && campos.idServicio !== null) e.exigirId('idServicio', campos.idServicio);
    if (Object.hasOwn(campos, 'inicio')) e.exigirFechaHora('inicio', campos.inicio);
    if (Object.hasOwn(campos, 'fin')) e.exigirFechaHora('fin', campos.fin);
    e.lanzarSiHay();

    await db.conTransaccion(async (conexion) => {
      const actividad = await this.#obtenerParaEditar(conexion, id);
      await this.#verificarAlcance(autor, actividad.idEmpleado);
      if (!actividad.esEditable()) throw AppError.reglaNegocio(MENSAJES.AGENDA.NO_EDITABLE(actividad.estado));
      const anterior = actividad.aInstantanea();

      const inicio = campos.inicio ?? anterior.inicio;
      const fin = campos.fin ?? anterior.fin;
      const error = AgendaEmpleado.errorDeHorario(inicio, fin);
      if (error !== null) throw AppError.validacion(MENSAJES.AGENDA[error], [{ campo: 'fin', mensaje: MENSAJES.AGENDA[error] }]);
      actividad.reprogramar(inicio, fin);
      if (Object.hasOwn(campos, 'titulo')) actividad.titulo = campos.titulo;
      if (Object.hasOwn(campos, 'descripcion')) actividad.descripcion = campos.descripcion;
      if (Object.hasOwn(campos, 'idServicio')) {
        if (campos.idServicio !== null) await servicioService.verificarActivo(conexion, Number(campos.idServicio));
        actividad.idServicio = campos.idServicio;
      }
      await this.verificarSinCruce(conexion, actividad.idEmpleado, actividad.inicio, actividad.fin, id);
      actividad.marcarActualizado();
      const f = actividad.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE agenda_empleado SET id_servicios = ?, fecha = ?, hora_inicio = ?, hora_fin = ?, titulo = ?, descripcion = ?, fecha_actualizacion = ?
         WHERE id_agenda_empleado = ?`,
        [f.id_servicios, f.fecha, f.hora_inicio, f.hora_fin, f.titulo, f.descripcion, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, actividad.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-79 · FR-006 */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const actividad = await this.#obtenerParaEditar(conexion, id);
      await this.#verificarAlcance(autor, actividad.idEmpleado);
      const anterior = actividad.estado;
      if (!actividad.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.AGENDA.TRANSICION(anterior, datos.estado));
      actividad.cambiarEstado(datos.estado);
      actividad.marcarActualizado();
      await this.#guardarEstado(conexion, actividad);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: actividad.estado });
    });
    return this.obtenerPorId(id);
  }

  /** HU-80 · FR-007: actividades y horas programadas por empleado (sin las canceladas). */
  async reporte(filtros = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const { datos } = await this.listar({ ...filtros, vista: undefined, page: 1, limit: 100 }, usuario);
    // El reporte no se pagina: se vuelve a consultar sin limite cuando hay mas de 100.
    const todas = datos.length < 100 ? datos : await this.#todas(filtros, usuario);
    const porEmpleado = new Map();
    for (const a of todas) {
      if (a.estado === R.ESTADO.CANCELADA) continue;
      const j = a.toJSON();
      if (!porEmpleado.has(a.idEmpleado)) porEmpleado.set(a.idEmpleado, { idEmpleado: a.idEmpleado, empleado: j.empleado.nombreCompleto, actividades: 0, horasProgramadas: 0 });
      const g = porEmpleado.get(a.idEmpleado);
      g.actividades += 1;
      g.horasProgramadas = Math.round((g.horasProgramadas + a.horasProgramadas()) * 100) / 100;
    }
    return { total: todas.length, horasPorEmpleado: [...porEmpleado.values()], actividades: todas };
  }

  async #todas(filtros, usuario) {
    const resultado = [];
    for (let page = 1; ; page += 1) {
      const { datos } = await this.listar({ ...filtros, vista: undefined, page, limit: 100 }, usuario);
      resultado.push(...datos);
      if (datos.length < 100) return resultado;
    }
  }

  // ================================================================ Indicador de desempeno (spec 020)

  // ---------------------------------------------------------------- HU-142
  /** HU-142 · FR-003: empleados asignados por servicio con fecha y horario; lista y calendario. */
  async programacionServicios(filtros = {}) {
    const r = rangoIndicador(filtros, 'semana');
    const e = new ColectorErrores();
    e.exigirId('empleado', filtros.empleado, { requerido: false });
    e.exigirId('servicio', filtros.servicio, { requerido: false });
    e.lanzarSiHay();
    const condiciones = ["a.estado <> 'cancelada'", 'a.id_servicios IS NOT NULL', 'a.fecha BETWEEN ? AND ?'];
    const parametros = [r.desde, r.hasta];
    if (filtros.empleado) (condiciones.push('a.id_empleados = ?'), parametros.push(Number(filtros.empleado)));
    if (filtros.servicio) (condiciones.push('a.id_servicios = ?'), parametros.push(Number(filtros.servicio)));
    const filas = await db.ejecutar(
      `SELECT a.id_agenda_empleado, a.fecha, a.hora_inicio, a.hora_fin, a.estado, a.titulo, s.id_servicio, s.nombre AS servicio,
              e.id_empleado, CONCAT_WS(' ', e.primer_nombre, e.primer_apellido) AS empleado
       FROM agenda_empleado a INNER JOIN servicios s ON s.id_servicio = a.id_servicios INNER JOIN empleados e ON e.id_empleado = a.id_empleados
       WHERE ${condiciones.join(' AND ')} ORDER BY a.fecha, a.hora_inicio, s.nombre, empleado`,
      parametros
    );
    const lista = filas.map((f) => ({
      idActividad: f.id_agenda_empleado,
      fecha: fechas.aFechaISO(f.fecha),
      horaInicio: String(f.hora_inicio).slice(0, 5),
      horaFin: String(f.hora_fin).slice(0, 5),
      servicio: { id: f.id_servicio, nombre: f.servicio },
      empleado: { id: f.id_empleado, nombreCompleto: f.empleado },
      titulo: f.titulo,
      estado: f.estado
    }));
    const calendario = {};
    for (const x of lista) (calendario[x.fecha] ??= []).push(x);
    const porServicio = {};
    for (const x of lista) {
      porServicio[x.servicio.id] ??= { servicio: x.servicio, empleados: new Map() };
      porServicio[x.servicio.id].empleados.set(x.empleado.id, x.empleado);
    }
    return {
      ...r,
      filtros: { empleado: filtros.empleado ? Number(filtros.empleado) : null, servicio: filtros.servicio ? Number(filtros.servicio) : null },
      lista,
      calendario: Object.entries(calendario).map(([fecha, actividades]) => ({ fecha, actividades })),
      porServicio: Object.values(porServicio).map((s) => ({ servicio: s.servicio, empleados: [...s.empleados.values()] })),
      sinDatos: lista.length === 0
    };
  }
}

module.exports = new AgendaEmpleadoService();
