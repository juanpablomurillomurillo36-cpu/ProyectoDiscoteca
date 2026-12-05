/**
 * services/agendaEvento.service.js
 * ---------------------------------------------------------------------
 * Agenda de eventos (spec 015):
 *  HU-99 programar (FR-001, RN-28)        HU-100 consultar (FR-002)
 *  HU-101 actualizar (FR-003)             HU-102 estado (FR-004, RN-29)
 *  HU-103 asignar empleados y servicios (FR-005, FR-006, RN-19 de la 012)
 *  HU-104 reporte (FR-007)                HU-105 recordatorios (FR-008, FR-009)
 * Los empleados asignados son actividades en agenda_empleado con id_agenda_evento:
 * asi heredan la validacion de cruces de la 012.
 * El portal del cliente (HU-106..HU-110) esta en evento.service.js (fiestas privadas).
 */

const db = require('../config/database');
const { AgendaEvento } = require('../models/AgendaEvento');
const { NotificacionEvento } = require('../models/NotificacionEvento');
const { AgendaEmpleado } = require('../models/AgendaEmpleado');
const { Evento } = require('../models/Evento');
const bitacora = require('./bitacora.service');
const agendaEmpleadoService = require('./agendaEmpleado.service');
const servicioService = require('./servicio.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_AGENDA_EVENTO: R, BITACORA, PERMISOS } = require('../utils/constants');
const configRecordatorioService = require('./configRecordatorio.service');
const agendaEventoServicioService = require('./agendaEventoServicio.service');
const notificacionEventoService = require('./notificacionEvento.service');

const COLUMNAS = 'a.*, ev.nombre AS nombre_evento';
const DESDE = 'agenda_eventos a INNER JOIN evento ev ON ev.id_evento = a.id_evento';
const INICIO_SQL = 'TIMESTAMP(a.fecha, a.hora)';
const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function rellenar(plantilla, valores) {
  return String(plantilla).replace(/\{\{(\w+)\}\}/g, (_, clave) => valores[clave] ?? '');
}

class AgendaEventoService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_EVENTOS, accion, entidad: BITACORA.ENTIDAD_AGENDA_EVENTO, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #limpiar(v) {
    return typeof v === 'string' ? formato.limpiarTexto(v) : v;
  }

  #validar(e, datos, creando) {
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (creando) e.exigirId('idEvento', datos.idEvento);
    if (hay('titulo')) e.exigirTexto('titulo', datos.titulo, { minimo: 3, maximo: 80 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS);
    if (hay('descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 500 });
    if (hay('ubicacion')) e.exigirTexto('ubicacion', datos.ubicacion, { requerido: false, maximo: 80 });
    if (hay('inicio')) e.exigirFechaHora('inicio', datos.inicio);
    if (hay('fin')) e.exigirFechaHora('fin', datos.fin);
  }

  #verificarHorario(actividad) {
    const error = AgendaEmpleado.errorDeHorario(actividad.inicio, actividad.fin);
    if (error !== null) {
      const mensaje = error === 'FIN_ANTES' ? MENSAJES.AGENDA_EVENTO.FIN_ANTES : MENSAJES.AGENDA.DURACION;
      throw AppError.validacion(mensaje, [{ campo: 'fin', mensaje }]);
    }
  }

  /** RN-28: el evento existe y no esta cancelado ni finalizado. */
  async #eventoAbierto(conexion, idEvento) {
    const [filas] = await conexion.execute('SELECT * FROM evento WHERE id_evento = ? FOR SHARE', [idEvento]);
    if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idEvento', mensaje: MENSAJES.EVENTO.NO_EXISTE(idEvento) }]);
    const evento = Evento.desdeFila(filas[0]);
    if (['cancelado', 'finalizado'].includes(evento.estado)) throw AppError.reglaNegocio(MENSAJES.AGENDA_EVENTO.EVENTO_CANCELADO);
    return evento;
  }

  async #cargarAsignaciones(actividad, conexion = null) {
    const ejecutar = (sql, p) => (conexion ? conexion.execute(sql, p).then(([f]) => f) : db.ejecutar(sql, p));
    const empleados = await ejecutar(
      `SELECT a.id_agenda_empleado, a.id_empleados, CONCAT_WS(' ', e.primer_nombre, e.primer_apellido) AS nombre, e.email
       FROM agenda_empleado a INNER JOIN empleados e ON e.id_empleado = a.id_empleados
       WHERE a.id_agenda_evento = ? AND a.estado <> 'cancelada' ORDER BY e.primer_nombre`,
      [actividad.id]
    );
    const servicios = await agendaEventoServicioService.deActividad(actividad.id, conexion);
    return actividad.asignar(
      empleados.map((f) => ({ idEmpleado: f.id_empleados, nombreCompleto: f.nombre, correo: f.email, idAgendaEmpleado: f.id_agenda_empleado })),
      servicios
    );
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE a.id_agenda_evento = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.AGENDA_EVENTO.NO_EXISTE(id));
    return this.#cargarAsignaciones(AgendaEvento.desdeFila(filas[0]), conexion);
  }

  /** Guarda estado, autor y fecha de actualizacion leidos del objeto AgendaEvento. */
  async #guardarEstado(conexion, actividad) {
    const f = actividad.aFilaBaseDatos();
    await conexion.execute('UPDATE agenda_eventos SET estado = ?, id_usuario_actualiza = ?, fecha_actualizacion = ? WHERE id_agenda_evento = ?', [
      f.estado,
      f.id_usuario_actualiza,
      f.fecha_actualizacion,
      actividad.id
    ]);
  }

  /** RN-27 (lo llama la cancelacion del evento): sus actividades programadas quedan canceladas. */
  async cancelarPorEvento(conexion, idEvento, autor = null) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE a.id_evento = ? AND a.estado = 'programada' FOR UPDATE`, [idEvento]);
    const actividades = filas.map((fila) => AgendaEvento.desdeFila(fila));
    for (const actividad of actividades) {
      actividad.cambiarEstado('cancelada');
      actividad.marcarActualizado(autor?.id ?? null);
      await this.#guardarEstado(conexion, actividad);
    }
    return actividades;
  }

  // ---------------------------------------------------------------- alcance (2026-12-05)
  /**
   * Sin agenda_eventos.todas el usuario solo ve, reporta y modifica sus actividades: las que creo
   * o en las que esta asignado su empleado. Devuelve null (todas) o { idUsuario, idEmpleado }.
   */
  async #alcance(usuario) {
    if (!usuario || usuario.tienePermiso(PERMISOS.AGENDA_EVENTOS_TODAS)) return null;
    const fila = await db.obtenerUno('SELECT id_empleado FROM empleados WHERE id_usuario = ?', [usuario.id]);
    return { idUsuario: usuario.id, idEmpleado: fila?.id_empleado ?? 0 };
  }

  #esPropia(actividad, propio) {
    return Number(actividad.idUsuarioCrea) === Number(propio.idUsuario) || actividad.empleados.some((emp) => Number(emp.idEmpleado) === Number(propio.idEmpleado));
  }

  /** 403 si la actividad no es del usuario (y no gestiona todas). */
  async #verificarAlcance(usuario, actividad) {
    const propio = await this.#alcance(usuario);
    if (propio !== null && !this.#esPropia(actividad, propio)) throw AppError.prohibido(MENSAJES.AGENDA_EVENTO.SOLO_PROPIAS);
  }

  // ---------------------------------------------------------------- publicos
  /** HU-99 · FR-001, RN-28: queda pendiente (programada); guarda quien la creo. */
  async programar(datos, autor) {
    const limpios = { ...datos, titulo: this.#limpiar(datos?.titulo), descripcion: this.#limpiar(datos?.descripcion), ubicacion: this.#limpiar(datos?.ubicacion) };
    const e = new ColectorErrores();
    this.#validar(e, limpios, true);
    e.lanzarSiHay('No se pudo programar la actividad porque hay datos invalidos.');
    const actividad = new AgendaEvento({ ...limpios, idUsuarioCrea: autor?.id ?? null, fechaCreacion: new Date() });
    this.#verificarHorario(actividad);
    await db.conTransaccion(async (conexion) => {
      await this.#eventoAbierto(conexion, actividad.idEvento);
      const f = actividad.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
      const [r] = await conexion.execute(`INSERT INTO agenda_eventos (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      actividad.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, actividad.id, null, actividad.aInstantanea());
    });
    return this.obtenerPorId(actividad.id);
  }

  /** HU-100 · FR-002: ?evento&empleado&servicio&estado&desde&hasta&q (sin "todas": solo las propias) */
  async listar(filtros = {}, usuario = null) {
    const e = new ColectorErrores();
    e.exigirId('evento', filtros.evento, { requerido: false });
    e.exigirId('empleado', filtros.empleado, { requerido: false });
    e.exigirId('servicio', filtros.servicio, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const propio = await this.#alcance(usuario);
    if (propio !== null) filtro.agregar("(a.id_usuario_crea = ? OR EXISTS (SELECT 1 FROM agenda_empleado ae WHERE ae.id_agenda_evento = a.id_agenda_evento AND ae.id_empleados = ? AND ae.estado <> 'cancelada'))", propio.idUsuario, propio.idEmpleado);
    filtro.siHay(filtros.evento, 'a.id_evento = ?', Number(filtros.evento));
    filtro.siHay(filtros.estado, 'a.estado = ?');
    filtro.siHay(filtros.desde, 'a.fecha >= ?');
    filtro.siHay(filtros.hasta, 'a.fecha <= ?');
    filtro.siHay(filtros.empleado, "EXISTS (SELECT 1 FROM agenda_empleado ae WHERE ae.id_agenda_evento = a.id_agenda_evento AND ae.id_empleados = ? AND ae.estado <> 'cancelada')", Number(filtros.empleado));
    filtro.siHay(filtros.servicio, 'EXISTS (SELECT 1 FROM agenda_evento_servicio x WHERE x.id_agenda_evento = a.id_agenda_evento AND x.id_servicio = ?)', Number(filtros.servicio));
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar('(a.titulo LIKE ? OR a.descripcion LIKE ?)', patronLike(texto), patronLike(texto));
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: `${INICIO_SQL} ASC`, query: filtros });
    const datos = [];
    for (const fila of pagina.filas) datos.push(await this.#cargarAsignaciones(AgendaEvento.desdeFila(fila)));
    return { ...pagina, datos };
  }

  async obtenerPorId(id, usuario = null) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE a.id_agenda_evento = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.AGENDA_EVENTO.NO_EXISTE(id));
    const actividad = await this.#cargarAsignaciones(AgendaEvento.desdeFila(fila));
    await this.#verificarAlcance(usuario, actividad);
    return actividad;
  }

  /** HU-101 · FR-003: datos y horario; las agendas de los empleados asignados se mueven con la actividad. */
  async actualizar(id, datos, autor) {
    const campos = formato.soloCamposPermitidos(datos, AgendaEvento.CAMPOS_EDITABLES);
    if (formato.estaVacio(campos) && !datos?.empleados && !datos?.servicios) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS([...AgendaEvento.CAMPOS_EDITABLES, 'empleados', 'servicios']));
    for (const c of ['titulo', 'descripcion', 'ubicacion']) if (Object.hasOwn(campos, c)) campos[c] = this.#limpiar(campos[c]);
    const e = new ColectorErrores();
    this.#validar(e, campos, false);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const actividad = await this.#obtenerParaEditar(conexion, id);
      await this.#verificarAlcance(autor, actividad);
      if (!actividad.esEditable()) throw AppError.reglaNegocio(MENSAJES.AGENDA_EVENTO.NO_EDITABLE(actividad.estado));
      const anterior = actividad.aInstantanea();
      for (const [c, v] of Object.entries(campos)) actividad[c] = v;
      this.#verificarHorario(actividad);
      actividad.marcarActualizado(autor.id);
      const f = actividad.aFilaBaseDatos();
      await conexion.execute(
        'UPDATE agenda_eventos SET titulo = ?, tipo = ?, descripcion = ?, ubicacion = ?, fecha = ?, hora = ?, hora_fin = ?, id_usuario_actualiza = ?, fecha_actualizacion = ? WHERE id_agenda_evento = ?',
        [f.titulo, f.tipo, f.descripcion, f.ubicacion, f.fecha, f.hora, f.hora_fin, f.id_usuario_actualiza, f.fecha_actualizacion, id]
      );
      // Mueve la actividad en la agenda de cada empleado asignado (sin cruces).
      for (const emp of actividad.empleados) {
        await agendaEmpleadoService.verificarSinCruce(conexion, emp.idEmpleado, actividad.inicio, actividad.fin, emp.idAgendaEmpleado);
        await conexion.execute('UPDATE agenda_empleado SET fecha = ?, hora_inicio = ?, hora_fin = ?, titulo = ?, fecha_actualizacion = ? WHERE id_agenda_empleado = ?', [
          f.fecha,
          f.hora,
          f.hora_fin,
          f.titulo,
          fechas.ahoraMySQL(),
          emp.idAgendaEmpleado
        ]);
      }
      if (Array.isArray(datos?.empleados) || Array.isArray(datos?.servicios)) await this.#aplicarAsignaciones(conexion, actividad, datos, autor);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, actividad.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-102 · FR-004, RN-29 */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const actividad = await this.#obtenerParaEditar(conexion, id);
      await this.#verificarAlcance(autor, actividad);
      const anterior = actividad.estado;
      if (!actividad.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.AGENDA_EVENTO.TRANSICION(anterior, datos.estado));
      actividad.cambiarEstado(datos.estado);
      actividad.marcarActualizado(autor.id);
      await this.#guardarEstado(conexion, actividad);
      // La agenda de los empleados sigue a la actividad.
      const estadoEmpleado = { completada: 'completada', cancelada: 'cancelada' }[datos.estado];
      if (estadoEmpleado) {
        await agendaEmpleadoService.cambiarEstadoDonde(conexion, "a.id_agenda_evento = ? AND a.estado = 'programada'", [id], estadoEmpleado);
      }
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: actividad.estado });
    });
    return this.obtenerPorId(id);
  }

  #validarAsignaciones(datos) {
    const e = new ColectorErrores();
    if (datos?.empleados !== undefined) e.exigirListaIds('empleados', datos.empleados, { minimo: 0 });
    if (datos?.servicios !== undefined) e.exigirListaIds('servicios', datos.servicios, { minimo: 0 });
    if (datos?.empleados === undefined && datos?.servicios === undefined) e.agregar('empleados', MENSAJES.VALIDACION.SIN_CAMPOS(['empleados', 'servicios']));
    e.lanzarSiHay();
  }

  /** FR-005, FR-006: reemplaza empleados y servicios. Un empleado nuevo recibe la actividad en su agenda (con validacion de cruce). */
  async #aplicarAsignaciones(conexion, actividad, datos, autor) {
    this.#validarAsignaciones(datos);
    const cambios = { agregados: [], retirados: [] };
    if (Array.isArray(datos.empleados)) {
      const nuevos = new Set(datos.empleados.map(Number));
      const actuales = new Map(actividad.empleados.map((emp) => [emp.idEmpleado, emp]));
      for (const [idEmpleado, emp] of actuales) {
        if (!nuevos.has(idEmpleado)) {
          await agendaEmpleadoService.cambiarEstadoDonde(conexion, 'a.id_agenda_empleado = ?', [emp.idAgendaEmpleado], 'cancelada');
          cambios.retirados.push(idEmpleado);
        }
      }
      for (const idEmpleado of nuevos) {
        if (actuales.has(idEmpleado)) continue;
        const turno = new AgendaEmpleado({
          idEmpleado,
          idAgendaEvento: actividad.id,
          inicio: actividad.inicio,
          fin: actividad.fin,
          titulo: actividad.titulo,
          descripcion: actividad.descripcion,
          fechaCreacion: new Date()
        });
        await agendaEmpleadoService.insertar(conexion, turno, autor); // RN-18 y RN-19: activo y sin cruces
        cambios.agregados.push(idEmpleado);
      }
    }
    if (Array.isArray(datos.servicios)) {
      for (const idServicio of datos.servicios) await servicioService.verificarActivo(conexion, Number(idServicio), 'servicios');
      await agendaEventoServicioService.reemplazar(conexion, actividad.id, datos.servicios.map(Number));
    }
    await this.#bitacora(conexion, autor, BITACORA.ASIGNAR, actividad.id, null, { ...cambios, servicios: datos.servicios });
    return cambios;
  }

  /** HU-103 · FR-005, FR-006 */
  async asignar(id, datos, autor) {
    this.#validarAsignaciones(datos);
    await db.conTransaccion(async (conexion) => {
      const actividad = await this.#obtenerParaEditar(conexion, id);
      await this.#verificarAlcance(autor, actividad);
      if (!actividad.esEditable()) throw AppError.reglaNegocio(MENSAJES.AGENDA_EVENTO.NO_EDITABLE(actividad.estado));
      await this.#eventoAbierto(conexion, actividad.idEvento);
      await this.#aplicarAsignaciones(conexion, actividad, datos, autor);
    });
    return this.obtenerPorId(id);
  }

  /** HU-104 · FR-007: ?agrupar=empleado|servicio|fecha|estado */
  async reporte(filtros = {}, usuario = null) {
    const agrupar = filtros.agrupar ?? 'empleado';
    const e = new ColectorErrores();
    e.exigirValorDeLista('agrupar', agrupar, R.AGRUPAR);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const actividades = [];
    for (let page = 1; ; page += 1) {
      const { datos } = await this.listar({ ...filtros, page, limit: 100 }, usuario);
      actividades.push(...datos.map((a) => a.toJSON()));
      if (datos.length < 100) break;
    }
    const grupos = new Map();
    const agregar = (clave, actividad) => {
      if (!grupos.has(clave)) grupos.set(clave, { grupo: clave, total: 0, actividades: [] });
      const g = grupos.get(clave);
      g.total += 1;
      g.actividades.push({ id: actividad.id, titulo: actividad.titulo, evento: actividad.evento.nombre, inicio: actividad.inicio, fin: actividad.fin, estado: actividad.estado });
    };
    for (const a of actividades) {
      if (agrupar === 'empleado') (a.empleados.length ? a.empleados.map((x) => x.nombreCompleto) : ['Sin asignar']).forEach((k) => agregar(k, a));
      else if (agrupar === 'servicio') (a.servicios.length ? a.servicios.map((x) => x.nombre) : ['Sin servicio']).forEach((k) => agregar(k, a));
      else if (agrupar === 'fecha') agregar(a.inicio.slice(0, 10), a);
      else agregar(a.estado, a);
    }
    return { agrupar, total: actividades.length, grupos: [...grupos.values()] };
  }

  /**
   * HU-105 · FR-008, FR-009, SC-001: envia los recordatorios que ya cumplieron su antelacion.
   * Cada destinatario se procesa aparte: una direccion invalida queda fallida y no detiene los demas.
   * Las actividades canceladas no se notifican (caso limite). Lo llama el programador cada 15 min.
   */
  async procesarRecordatorios(ahora = new Date()) {
    const config = await configRecordatorioService.obtener();
    const porTipo = new Map(config.map((c) => [c.tipo, c]));
    const filas = await db.ejecutar(
      `SELECT ${COLUMNAS}, c.email AS correo_cliente FROM ${DESDE} LEFT JOIN clientes c ON c.id_cliente = ev.id_cliente
       WHERE a.estado IN ('programada', 'en_progreso') AND ev.estado NOT IN ('cancelado', 'finalizado') AND ${INICIO_SQL} > ?`,
      [fechas.aFechaHoraMySQL(ahora)]
    );
    const resumen = { enviadas: 0, fallidas: 0 };
    for (const fila of filas) {
      const actividad = await this.#cargarAsignaciones(AgendaEvento.desdeFila(fila));
      const conf = porTipo.get(actividad.tipo);
      const programadaPara = new Date(actividad.inicio.getTime() - conf.horasAntelacion * 3600 * 1000);
      if (programadaPara > ahora) continue;
      const j = actividad.toJSON();
      const texto = rellenar(conf.plantilla, { titulo: j.titulo, fecha: j.inicio.slice(0, 10), hora: j.inicio.slice(11), ubicacion: j.ubicacion ?? 'por definir', descripcion: j.descripcion ?? '' });
      const destinatarios = [...actividad.empleados.map((x) => x.correo), fila.correo_cliente].filter(Boolean);
      for (const destino of [...new Set(destinatarios)]) {
        if (await notificacionEventoService.existe(actividad.id, destino)) continue;
        const notificacion = new NotificacionEvento({
          idAgendaEvento: actividad.id,
          destinatario: destino,
          canal: notificador.canalPara ? await notificador.canalPara(destino) : 'correo',
          programadaPara
        });
        if (!PATRON_EMAIL.test(destino)) {
          notificacion.marcarFallida('Direccion de correo invalida');
        } else {
          const ok = await notificador.enviar({ para: [destino], asunto: `Recordatorio: ${j.titulo}`, texto });
          if (ok) notificacion.marcarEnviada();
          else notificacion.marcarFallida('No se pudo entregar la notificacion');
        }
        await notificacionEventoService.registrar(notificacion);
        resumen[notificacion.fueEnviada() ? 'enviadas' : 'fallidas'] += 1;
      }
    }
    return resumen;
  }
}

module.exports = new AgendaEventoService();
