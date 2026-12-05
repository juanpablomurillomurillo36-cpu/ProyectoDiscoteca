/**
 * services/evento.service.js
 * ---------------------------------------------------------------------
 * Eventos (spec 014):
 *  HU-89 registrar + adjuntos (FR-001..FR-003)   HU-90 consultar (FR-004)
 *  HU-91 actualizar (FR-005, FR-006, RN-26)      HU-92 estado (FR-007, FR-008, RN-27)
 *  HU-93 reporte y asistentes (FR-009)
 * Las fichas tecnicas estan en fichaTecnica.service.js.
 *
 * Fiestas privadas del portal del cliente y cartelera (spec 015, HU-106..HU-110)
 *
 * Indicador de desempeno (spec 020)
 */

const db = require('../config/database');
const { Evento } = require('../models/Evento');
const bitacora = require('./bitacora.service');
const clienteService = require('./cliente.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_EVENTO: R, REGLAS_SERVICIO, BITACORA } = require('../utils/constants');
const { AgendaEmpleado } = require('../models/AgendaEmpleado');
const { rangoIndicador, columnasEvento } = require('../utils/indicadores');
const eventoServicioService = require('./eventoServicio.service');

const COLUMNAS = `ev.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente, c.email AS correo_cliente`;
const DESDE = 'evento ev LEFT JOIN clientes c ON c.id_cliente = ev.id_cliente';
const INICIO_SQL = 'TIMESTAMP(ev.fecha, ev.hora_inicio)';

class EventoService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion, entidad: BITACORA.ENTIDAD_EVENTO, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  async #aforo() {
    const fila = await db.obtenerUno('SELECT aforo_maximo FROM config_aforo WHERE id_config = 1');
    return Number(fila?.aforo_maximo ?? 300);
  }

  #normalizar(datos) {
    const limpios = formato.soloCamposPermitidos(datos, [...Evento.CAMPOS_EDITABLES, 'imagenTamanoBytes', 'estado']);
    for (const c of ['nombre', 'descripcion', 'ubicacion']) if (typeof limpios[c] === 'string') limpios[c] = formato.limpiarTexto(limpios[c]);
    return limpios;
  }

  /** HU-89: validaciones de campos (todas al crear; las enviadas al editar). */
  async #validar(datos, creando) {
    const e = new ColectorErrores();
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 100 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS);
    if (hay('descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 1000 });
    if (hay('ubicacion')) e.exigirTexto('ubicacion', datos.ubicacion, { requerido: false, maximo: 80 });
    if (hay('inicio')) e.exigirFechaHora('inicio', datos.inicio);
    if (hay('fin')) e.exigirFechaHora('fin', datos.fin);
    if (hay('capacidadMaxima')) {
      const aforo = await this.#aforo();
      e.exigirEntero('capacidadMaxima', datos.capacidadMaxima, { minimo: 1 });
      if (!e.tieneError('capacidadMaxima') && Number(datos.capacidadMaxima) > aforo) e.agregar('capacidadMaxima', MENSAJES.EVENTO.CAPACIDAD_AFORO(aforo));
    }
    if (hay('idCliente')) e.exigirId('idCliente', datos.idCliente, { requerido: false });
    if (creando) e.exigirValorDeLista('estado', datos.estado, [R.ESTADO.SOLICITADO, R.ESTADO.PROGRAMADO], { requerido: false });
    if (hay('imagenUrl')) {
      e.exigirTexto('imagenUrl', datos.imagenUrl, { requerido: false, maximo: 255, patron: /^https?:\/\/\S+$/, ejemplo: 'https://...' });
      const extension = String(datos.imagenUrl ?? '').split('?')[0].split('.').pop().toLowerCase();
      if (datos.imagenUrl && !e.tieneError('imagenUrl') && !REGLAS_SERVICIO.FORMATOS_IMAGEN.includes(extension)) e.agregar('imagenUrl', MENSAJES.EVENTO.IMAGEN_FORMATO);
    }
    if (Object.hasOwn(datos, 'imagenTamanoBytes')) {
      e.exigirEntero('imagenTamanoBytes', datos.imagenTamanoBytes, { minimo: 1 });
      if (Number(datos.imagenTamanoBytes) > REGLAS_SERVICIO.TAMANO_IMAGEN_BYTES) e.agregar('imagenTamanoBytes', MENSAJES.EVENTO.IMAGEN_TAMANO);
    }
    e.lanzarSiHay(creando ? 'No se pudo registrar el evento porque hay datos invalidos.' : 'No se pudo actualizar el evento porque hay datos invalidos.');
  }

  /** FR-001 / FR-002: fechas coherentes y cliente en fiestas privadas. */
  async #verificarCoherencia(conexion, evento) {
    if (evento.fin <= evento.inicio) throw AppError.validacion(MENSAJES.EVENTO.FIN_ANTES, [{ campo: 'fin', mensaje: MENSAJES.EVENTO.FIN_ANTES }]);
    if (evento.esFiestaPrivada()) {
      if (evento.idCliente === null) throw AppError.validacion(MENSAJES.EVENTO.CLIENTE_REQUERIDO, [{ campo: 'idCliente', mensaje: MENSAJES.EVENTO.CLIENTE_REQUERIDO }]);
      await clienteService.verificarActivo(conexion, evento.idCliente);
    }
  }

  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE ev.id_evento = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.EVENTO.NO_EXISTE(id));
    return Evento.desdeFila(filas[0]);
  }

  async #guardar(conexion, evento) {
    const f = evento.aFilaBaseDatos();
    const columnas = ['nombre', 'tipo', 'descripcion', 'ubicacion', 'fecha', 'hora_inicio', 'fecha_fin', 'hora_fin', 'capacidad_maxima', 'imagen_url', 'id_cliente', 'fecha_actualizacion'];
    await conexion.execute(`UPDATE evento SET ${columnas.map((c) => `${c} = ?`).join(', ')} WHERE id_evento = ?`, [...columnas.map((c) => f[c]), evento.id]);
  }

  // ---------------------------------------------------------------- publicos
  /** HU-89 · FR-001, FR-002: queda programado (o solicitado) con codigo unico. */
  async crear(datosCrudos, autor, { alInsertar = null } = {}) {
    const datos = this.#normalizar(datosCrudos);
    await this.#validar(datos, true);
    // 2026-12-05: la ficha tecnica se registra en el mismo formulario del evento.
    // { fichaTecnica: { idTematica | tematica, cantidadInvitados, observaciones, servicios } };
    // su franja es el horario del evento si no se indica.
    const fichaService = require('./fichaTecnica.service');
    const crudaFicha = datosCrudos?.fichaTecnica;
    const ficha = crudaFicha && typeof crudaFicha === 'object'
      ? fichaService.validarNueva({ franjaInicio: datos.inicio, franjaFin: datos.fin, ...crudaFicha }, { prefijo: 'fichaTecnica.', sinEvento: true })
      : null;
    const despues = alInsertar;
    alInsertar = ficha === null ? despues : async (conexion, evento) => {
      await fichaService.crearEn(conexion, evento, ficha, autor);
      if (despues) await despues(conexion, evento);
    };
    const evento = new Evento({ ...datos, idCliente: datos.idCliente ?? null, estado: datos.estado ?? R.ESTADO.PROGRAMADO, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      await this.#verificarCoherencia(conexion, evento);
      const f = evento.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
      const [r] = await conexion.execute(`INSERT INTO evento (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      evento.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, evento.id, null, evento.aInstantanea());
      if (alInsertar) await alInsertar(conexion, evento); // p. ej. servicios pedidos de una fiesta (015)
    });
    return this.obtenerPorId(evento.id);
  }

  /** HU-90 · FR-004: ?q (nombre, codigo, ubicacion), ?tipo, ?estado, ?fecha, ?desde, ?hasta */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirFecha('fecha', filtros.fecha, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) {
      const p = patronLike(texto);
      filtro.agregar('(ev.nombre LIKE ? OR ev.codigo = ? OR ev.ubicacion LIKE ? OR ev.tipo LIKE ?)', p, texto.toUpperCase(), p, patronLike(texto.replace(/\s+/g, '_')));
    }
    filtro.siHay(filtros.tipo, 'ev.tipo = ?');
    filtro.siHay(filtros.estado, 'ev.estado = ?');
    filtro.siHay(filtros.fecha, 'ev.fecha = ?');
    filtro.siHay(filtros.desde, 'ev.fecha >= ?');
    filtro.siHay(filtros.hasta, 'ev.fecha <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: `${INICIO_SQL} ASC`, query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Evento.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE ev.id_evento = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.EVENTO.NO_EXISTE(id));
    return Evento.desdeFila(fila);
  }

  /** HU-90 esc. 2: con adjuntos, ficha tecnica y asistentes registrados. */
  async obtenerDetalle(id) {
    const evento = await this.obtenerPorId(id);
    const adjuntos = await db.ejecutar('SELECT * FROM adjuntos_evento WHERE id_evento = ? ORDER BY id_adjunto', [id]);
    const fichaService = require('./fichaTecnica.service');
    const ficha = await fichaService.deEvento(id);
    const asistentes = await this.asistentes(id);
    return {
      ...evento.toJSON(),
      adjuntos: adjuntos.map((a) => ({ id: a.id_adjunto, url: a.url, nombreArchivo: a.nombre, formato: a.formato, tamanoBytes: a.tamano_bytes })),
      fichaTecnica: ficha === null ? null : ficha.toJSON(),
      asistentes: { total: asistentes.length, clientes: asistentes }
    };
  }

  /** HU-91 · FR-005, FR-006, RN-26 */
  async actualizar(id, datosCrudos, autor) {
    if (datosCrudos && Object.hasOwn(datosCrudos, 'codigo')) {
      throw AppError.validacion(MENSAJES.EVENTO.CODIGO_NO_MODIFICABLE, [{ campo: 'codigo', mensaje: MENSAJES.EVENTO.CODIGO_NO_MODIFICABLE }]);
    }
    const datos = this.#normalizar(datosCrudos);
    delete datos.estado;
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Evento.CAMPOS_EDITABLES));
    await this.#validar(datos, false);
    await db.conTransaccion(async (conexion) => {
      const evento = await this.obtenerParaEditar(conexion, id);
      if (!evento.esEditable()) throw AppError.reglaNegocio(MENSAJES.EVENTO.NO_EDITABLE(evento.estado));
      const anterior = evento.aInstantanea();
      if (evento.estaEnCurso()) {
        const ajenos = Object.keys(datos).filter((c) => c !== 'imagenTamanoBytes' && !R.CAMPOS_EN_CURSO.includes(c));
        if (ajenos.length > 0) throw AppError.reglaNegocio(MENSAJES.EVENTO.EN_CURSO_CAMPOS(R.CAMPOS_EN_CURSO));
        if (Object.hasOwn(datos, 'fin') && AgendaEmpleado.aDate(datos.fin) < evento.fin) throw AppError.reglaNegocio(MENSAJES.EVENTO.EN_CURSO_FIN);
      }
      for (const campo of Evento.CAMPOS_EDITABLES) if (Object.hasOwn(datos, campo)) evento[campo] = datos[campo];
      await this.#verificarCoherencia(conexion, evento);
      evento.marcarActualizado();
      await this.#guardar(conexion, evento);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, evento.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-92 · FR-007, FR-008, RN-27 */
  async cambiarEstado(id, datos, autor) {
    const motivo = typeof datos?.motivo === 'string' ? formato.limpiarTexto(datos.motivo) : datos?.motivo;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    if (datos?.estado === R.ESTADO.CANCELADO && !motivo) e.agregar('motivo', MENSAJES.EVENTO.MOTIVO_REQUERIDO);
    e.exigirTexto('motivo', motivo, { requerido: false, minimo: 3, maximo: 200 });
    e.lanzarSiHay();
    const { evento, correos, estadoAnterior } = await db.conTransaccion(async (conexion) => {
      const ev = await this.obtenerParaEditar(conexion, id);
      const anterior = ev.estado;
      if (!ev.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.EVENTO.TRANSICION(anterior, datos.estado, ev.estadosSiguientes()));
      let destinatarios = [];
      let afectados = {};
      if (datos.estado === R.ESTADO.CANCELADO) {
        ev.cancelar(motivo);
        afectados = await this.#cancelarDependientes(conexion, id, autor);
        destinatarios = await this.#correosAsociados(conexion, ev);
      } else {
        ev.cambiarEstado(datos.estado);
      }
      ev.marcarActualizado();
      const f = ev.aFilaBaseDatos();
      await conexion.execute('UPDATE evento SET estado = ?, motivo_cancelacion = ?, fecha_actualizacion = ? WHERE id_evento = ?', [f.estado, f.motivo_cancelacion, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: ev.estado, motivo: motivo ?? null, ...afectados });
      return { evento: ev, correos: destinatarios, estadoAnterior: anterior };
    });
    const fecha = evento.toJSON().inicio.slice(0, 10);
    const correoCliente = (await db.obtenerUno('SELECT email FROM clientes WHERE id_cliente = ?', [evento.idCliente ?? 0]))?.email ?? null;
    // 015 FR-011: aprobacion o rechazo de una fiesta privada solicitada.
    if (estadoAnterior === R.ESTADO.SOLICITADO && evento.esFiestaPrivada() && correoCliente) {
      await notificador.enviar({
        para: [correoCliente],
        asunto: MENSAJES.FIESTA.CORREO_ASUNTO(evento.nombre, evento.estado),
        texto: MENSAJES.FIESTA.CORREO_TEXTO(evento.nombre, evento.estado, fecha)
      });
    } else if (correos.length > 0) {
      await notificador.enviar({
        para: correos,
        asunto: MENSAJES.EVENTO.CORREO_CANCELADO_ASUNTO(evento.nombre),
        texto: MENSAJES.EVENTO.CORREO_CANCELADO_TEXTO(evento.nombre, fecha, motivo)
      });
    }
    return { ...(await this.obtenerPorId(id)).toJSON(), notificados: correos };
  }

  /** RN-27: ficha y actividades pendientes del evento quedan canceladas. */
  async #cancelarDependientes(conexion, idEvento, autor) {
    // Carga perezosa: esos services dependen (indirectamente) de este.
    const fichaService = require('./fichaTecnica.service');
    const agendaEmpleadoService = require('./agendaEmpleado.service');
    const agendaEventoService = require('./agendaEvento.service');
    const fichas = await fichaService.cancelarPorEvento(conexion, idEvento);
    const turnos = await agendaEmpleadoService.cambiarEstadoDonde(
      conexion,
      "a.estado = 'programada' AND (a.id_evento = ? OR a.id_agenda_evento IN (SELECT id_agenda_evento FROM agenda_eventos WHERE id_evento = ?))",
      [idEvento, idEvento],
      'cancelada'
    );
    const actividades = await agendaEventoService.cancelarPorEvento(conexion, idEvento, autor);
    return { fichaCancelada: fichas.length > 0, turnosCancelados: turnos.length, actividadesCanceladas: actividades.length };
  }

  /** Empleados programados para el evento y el cliente de la fiesta privada. */
  async #correosAsociados(conexion, evento) {
    const [empleados] = await conexion.execute(
      `SELECT DISTINCT e.email FROM agenda_empleado a INNER JOIN empleados e ON e.id_empleado = a.id_empleados
       WHERE e.email IS NOT NULL AND (a.id_evento = ? OR a.id_agenda_evento IN (SELECT id_agenda_evento FROM agenda_eventos WHERE id_evento = ?))`,
      [evento.id, evento.id]
    );
    const [cliente] = evento.idCliente ? await conexion.execute('SELECT email FROM clientes WHERE id_cliente = ? AND email IS NOT NULL', [evento.idCliente]) : [[]];
    return [...new Set([...empleados.map((f) => f.email), ...cliente.map((f) => f.email)])];
  }

  /** HU-93: clientes con entrada registrada durante el evento. */
  async asistentes(id) {
    const evento = await this.obtenerPorId(id);
    const filas = await db.ejecutar(
      `SELECT c.id_cliente, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre, c.documento, MIN(TIMESTAMP(i.fecha, i.hora)) AS hora_ingreso
       FROM ingresos i INNER JOIN clientes c ON c.id_cliente = i.id_cliente
       WHERE i.tipo = 'entrada' AND TIMESTAMP(i.fecha, i.hora) BETWEEN ? AND ?
       GROUP BY c.id_cliente, c.primer_nombre, c.primer_apellido, c.documento ORDER BY hora_ingreso`,
      [fechas.aFechaHoraMySQL(evento.inicio), fechas.aFechaHoraMySQL(evento.fin)]
    );
    return filas.map((f) => ({ idCliente: f.id_cliente, nombreCompleto: f.nombre, numeroDocumento: f.documento, horaIngreso: fechas.aFechaHoraISO(f.hora_ingreso) }));
  }

  /** HU-93 · FR-009: por tipo, tematica y estado, con fecha y hora de generacion. */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'ev.fecha >= ?');
    filtro.siHay(filtros.hasta, 'ev.fecha <= ?');
    filtro.siHay(filtros.tipo, 'ev.tipo = ?');
    filtro.siHay(filtros.estado, 'ev.estado = ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY ${INICIO_SQL}`, filtro.parametros);
    const eventos = filas.map((f) => Evento.desdeFila(f).toJSON());
    const contar = (clave) => eventos.reduce((m, ev) => ({ ...m, [ev[clave] ?? 'sin_tematica']: (m[ev[clave] ?? 'sin_tematica'] ?? 0) + 1 }), {});
    return {
      generadoEn: fechas.aFechaHoraISO(new Date()),
      total: eventos.length,
      porTipo: contar('tipo'),
      porTematica: contar('tematica'),
      porEstado: contar('estado'),
      eventos
    };
  }

  // ================================================================ Fiestas privadas del portal del cliente y cartelera (spec 015, HU-106..HU-110)
  async #clienteDe(usuario) {
    const fila = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    return fila.id_cliente;
  }

  /** RN-30: la fiesta debe ser del cliente. */
  async propia(usuario, idEvento) {
    const idCliente = await this.#clienteDe(usuario);
    const evento = await this.obtenerPorId(idEvento);
    if (evento.idCliente !== idCliente || !evento.esFiestaPrivada()) throw AppError.prohibido(MENSAJES.FIESTA.AJENA);
    return evento;
  }

  exigirSolicitada(evento) {
    if (evento.estado !== R.ESTADO.SOLICITADO) throw AppError.reglaNegocio(MENSAJES.FIESTA.SOLO_SOLICITADA);
  }

  /** HU-106 esc. 2: fechas futuras y coherentes. */
  #validarFechas(inicio, fin) {
    if (AgendaEmpleado.aDate(inicio) <= new Date()) throw AppError.validacion(MENSAJES.FIESTA.PASADA, [{ campo: 'inicio', mensaje: MENSAJES.FIESTA.PASADA }]);
    if (AgendaEmpleado.aDate(fin) <= AgendaEmpleado.aDate(inicio)) throw AppError.validacion(MENSAJES.EVENTO.FIN_ANTES, [{ campo: 'fin', mensaje: MENSAJES.EVENTO.FIN_ANTES }]);
  }

  /** HU-106 · FR-010: evento fiesta privada en estado solicitado. */
  async solicitarFiesta(usuario, datos) {
    const e = new ColectorErrores();
    e.exigirFechaHora('inicio', datos?.inicio);
    e.exigirFechaHora('fin', datos?.fin);
    e.exigirEntero('invitados', datos?.invitados, { minimo: 1 });
    eventoServicioService.validar(e, datos?.servicios);
    e.lanzarSiHay('No se pudo registrar la solicitud porque hay datos invalidos.');
    this.#validarFechas(datos.inicio, datos.fin);
    const idCliente = await this.#clienteDe(usuario);
    const evento = await this.crear(
      {
        nombre: datos.nombre,
        tipo: 'fiesta_privada',
        descripcion: datos.descripcion,
        inicio: datos.inicio,
        fin: datos.fin,
        capacidadMaxima: datos.invitados,
        idCliente,
        estado: R.ESTADO.SOLICITADO
      },
      usuario,
      { alInsertar: (conexion, ev) => eventoServicioService.guardar(conexion, ev.id, datos.servicios) }
    );
    return this.detalleFiesta(usuario, evento.id);
  }

  /** HU-107 · FR-012: cartelera publica de eventos tematicos programados. */
  async cartelera(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const condiciones = ["ev.tipo = 'tematico'", "ev.estado IN ('programado', 'en_curso')", 'TIMESTAMP(COALESCE(ev.fecha_fin, ev.fecha), ev.hora_fin) >= NOW()'];
    const parametros = [];
    if (filtros.desde) {
      condiciones.push('ev.fecha >= ?');
      parametros.push(filtros.desde);
    }
    if (filtros.hasta) {
      condiciones.push('ev.fecha <= ?');
      parametros.push(filtros.hasta);
    }
    const filas = await db.ejecutar(`SELECT ev.* FROM evento ev WHERE ${condiciones.join(' AND ')} ORDER BY ev.fecha, ev.hora_inicio LIMIT 100`, parametros);
    return filas.map((f) => {
      const j = Evento.desdeFila(f).toJSON();
      return { id: j.id, nombre: j.nombre, inicio: j.inicio, fin: j.fin, imagenUrl: j.imagenUrl, descripcion: j.descripcion, tematica: j.tematica, ubicacion: j.ubicacion };
    });
  }

  /** HU-107 esc. 2 */
  async misEventos(usuario) {
    const idCliente = await this.#clienteDe(usuario);
    const filas = await db.ejecutar("SELECT * FROM evento WHERE id_cliente = ? AND tipo = 'fiesta_privada' ORDER BY fecha DESC", [idCliente]);
    return filas.map((f) => Evento.desdeFila(f));
  }

  /** HU-107 esc. 2 / HU-109 esc. 1: servicios, estado, historial y empleados asignados. */
  async detalleFiesta(usuario, idEvento) {
    const evento = await this.propia(usuario, idEvento);
    const { servicios, valorEstimado } = await eventoServicioService.deEvento(idEvento);
    const historial = (await bitacora.listarPorEntidad(BITACORA.ENTIDAD_EVENTO, idEvento))
      .filter((b) => [BITACORA.CREAR, BITACORA.CAMBIAR_ESTADO].includes(b.accion))
      .map((b) => ({ estado: b.valorNuevo?.estado ?? null, fecha: b.toJSON().fechaHora }));
    const empleados = await db.ejecutar(
      `SELECT DISTINCT e.id_empleado, CONCAT_WS(' ', e.primer_nombre, e.primer_apellido) AS nombre, ce.nombre AS categoria
       FROM agenda_empleado a INNER JOIN empleados e ON e.id_empleado = a.id_empleados INNER JOIN categoria_empleado ce ON ce.id_categoria_empleado = e.id_categoria_empleado
       WHERE a.estado <> 'cancelada' AND (a.id_evento = ? OR a.id_agenda_evento IN (SELECT id_agenda_evento FROM agenda_eventos WHERE id_evento = ?))`,
      [idEvento, idEvento]
    );
    const j = evento.toJSON();
    return {
      id: j.id,
      codigo: j.codigo,
      nombre: j.nombre,
      descripcion: j.descripcion,
      ubicacion: j.ubicacion,
      inicio: j.inicio,
      fin: j.fin,
      invitados: j.capacidadMaxima,
      estado: j.estado,
      editable: j.estado === R.ESTADO.SOLICITADO,
      servicios,
      valorEstimado,
      empleadosAsignados: empleados.map((x) => ({ id: x.id_empleado, nombreCompleto: x.nombre, categoria: x.categoria })),
      historial
    };
  }

  /** HU-108 · FR-013 */
  async modificarFiesta(usuario, idEvento, datos) {
    const evento = await this.propia(usuario, idEvento);
    this.exigirSolicitada(evento);
    const campos = formato.soloCamposPermitidos(datos, ['nombre', 'inicio', 'fin', 'descripcion', 'invitados', 'servicios']);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['nombre', 'inicio', 'fin', 'descripcion', 'invitados', 'servicios']));
    const j = evento.toJSON();
    const e = new ColectorErrores();
    if (Object.hasOwn(campos, 'inicio')) e.exigirFechaHora('inicio', campos.inicio);
    if (Object.hasOwn(campos, 'fin')) e.exigirFechaHora('fin', campos.fin);
    if (Object.hasOwn(campos, 'invitados')) e.exigirEntero('invitados', campos.invitados, { minimo: 1 });
    eventoServicioService.validar(e, campos.servicios);
    e.lanzarSiHay();
    this.#validarFechas(campos.inicio ?? j.inicio, campos.fin ?? j.fin);
    const { servicios, invitados, ...resto } = campos;
    if (!formato.estaVacio(resto) || invitados !== undefined) {
      await this.actualizar(idEvento, { ...resto, ...(invitados !== undefined ? { capacidadMaxima: invitados } : {}) }, usuario);
    }
    if (servicios !== undefined) await db.conTransaccion((conexion) => eventoServicioService.guardar(conexion, idEvento, servicios));
    return this.detalleFiesta(usuario, idEvento);
  }

  /** HU-109 esc. 2 · FR-014 */
  async cancelarFiesta(usuario, idEvento) {
    const evento = await this.propia(usuario, idEvento);
    this.exigirSolicitada(evento);
    await this.cambiarEstado(idEvento, { estado: R.ESTADO.CANCELADO, motivo: 'Cancelada por el cliente' }, usuario);
    return this.detalleFiesta(usuario, idEvento);
  }

  // ================================================================ Indicador de desempeno (spec 020)
  /** HU-145 · FR-006: tematicos vs fiestas privadas: cantidad, asistentes e ingresos (tabla y datos de grafica). */
  async tematicosVsPrivadas(filtros = {}) {
    const r = rangoIndicador(filtros);
    const filas = await db.ejecutar(
      `SELECT ev.tipo, COUNT(*) AS eventos, SUM(x.asistencia) AS asistentes, SUM(x.ventas_noche + x.servicios) AS ingresos
       FROM evento ev INNER JOIN (SELECT ev.id_evento, ${columnasEvento()} FROM evento ev) x ON x.id_evento = ev.id_evento
       WHERE ev.estado <> 'cancelado' AND ev.fecha BETWEEN ? AND ? GROUP BY ev.tipo`,
      [r.desde, r.hasta]
    );
    const de = (tipo) => filas.find((f) => f.tipo === tipo);
    const tabla = [
      ['tematico', 'Eventos tematicos'],
      ['fiesta_privada', 'Fiestas privadas']
    ].map(([tipo, etiqueta]) => ({ tipo, etiqueta, eventos: Number(de(tipo)?.eventos ?? 0), asistentes: Number(de(tipo)?.asistentes ?? 0), ingresos: Number(de(tipo)?.ingresos ?? 0) }));
    const totalEventos = tabla.reduce((s, x) => s + x.eventos, 0);
    tabla.forEach((x) => (x.porcentajeEventos = totalEventos === 0 ? 0 : Math.round((x.eventos / totalEventos) * 10000) / 100));
    return { ...r, tabla, totalEventos, sinDatos: totalEventos === 0 };
  }
}

module.exports = new EventoService();
