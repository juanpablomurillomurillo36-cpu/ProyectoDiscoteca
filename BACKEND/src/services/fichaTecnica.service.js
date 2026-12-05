/**
 * services/fichaTecnica.service.js
 * ---------------------------------------------------------------------
 * Fichas tecnicas de los eventos (spec 014, HU-94..HU-98).
 * HistorialFicha = bitacora (entidad 'ficha_tecnica'), con la nota del cambio.
 */

const db = require('../config/database');
const { FichaTecnica } = require('../models/FichaTecnica');
const { Evento } = require('../models/Evento');
const bitacora = require('./bitacora.service');
const servicioService = require('./servicio.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { HTTP, CODIGO_ERROR, REGLAS_EVENTO, BITACORA } = require('../utils/constants');
const tematicaService = require('./tematica.service');
const fichaServicioService = require('./fichaServicio.service');

const R = REGLAS_EVENTO.FICHA;
const COLUMNAS = 'f.*, ev.nombre AS nombre_evento, ev.codigo AS codigo_evento';
const DESDE = 'ficha_tecnica f INNER JOIN evento ev ON ev.id_evento = f.id_evento';

class FichaTecnicaService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion, entidad: BITACORA.ENTIDAD_FICHA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ fichas
  #validar(e, datos, creando) {
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (creando) e.exigirId('idEvento', datos.idEvento);
    if (creando && datos.idTematica === undefined && datos.tematica === undefined) e.agregar('idTematica', MENSAJES.FICHA.TEMATICA_REQUERIDA);
    if (Object.hasOwn(datos, 'idTematica')) e.exigirId('idTematica', datos.idTematica);
    if (Object.hasOwn(datos, 'tematica')) e.exigirTexto('tematica', typeof datos.tematica === 'string' ? formato.limpiarTexto(datos.tematica) : datos.tematica, { minimo: 3, maximo: 60 });
    if (hay('franjaInicio')) e.exigirFechaHora('franjaInicio', datos.franjaInicio);
    if (hay('franjaFin')) e.exigirFechaHora('franjaFin', datos.franjaFin);
    if (hay('cantidadInvitados')) e.exigirEntero('cantidadInvitados', datos.cantidadInvitados, { minimo: 0 });
    if (hay('observaciones')) e.exigirTexto('observaciones', datos.observaciones, { requerido: false, maximo: 500 });
    if (hay('servicios')) {
      e.exigirLista('servicios', datos.servicios, { minimo: 1, mensajeMinimo: MENSAJES.FICHA.SIN_SERVICIOS });
      if (Array.isArray(datos.servicios)) {
        const vistos = new Set();
        datos.servicios.forEach((s, i) => {
          e.exigirId(`servicios[${i}].idServicio`, s?.idServicio);
          e.exigirEntero(`servicios[${i}].cantidad`, s?.cantidad, { minimo: 1 });
          if (vistos.has(Number(s?.idServicio))) e.agregar(`servicios[${i}].idServicio`, MENSAJES.VALIDACION.LISTA_REPETIDOS('servicios'));
          vistos.add(Number(s?.idServicio));
        });
      }
    }
  }

  async #eventoBloqueado(conexion, idEvento) {
    const [filas] = await conexion.execute('SELECT * FROM evento WHERE id_evento = ? FOR UPDATE', [idEvento]);
    if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idEvento', mensaje: MENSAJES.EVENTO.NO_EXISTE(idEvento) }]);
    return Evento.desdeFila(filas[0]);
  }

  /** RN-24: franja dentro del evento e invitados entre 0 y la capacidad. */
  #verificarContraEvento(ficha, evento) {
    if (ficha.franjaFin <= ficha.franjaInicio) throw AppError.validacion(MENSAJES.FICHA.FRANJA_ANTES, [{ campo: 'franjaFin', mensaje: MENSAJES.FICHA.FRANJA_ANTES }]);
    if (!evento.contiene(ficha.franjaInicio, ficha.franjaFin)) throw AppError.validacion(MENSAJES.FICHA.FRANJA_FUERA, [{ campo: 'franjaInicio', mensaje: MENSAJES.FICHA.FRANJA_FUERA }]);
    if (evento.capacidadMaxima !== null && ficha.cantidadInvitados > evento.capacidadMaxima) {
      throw AppError.validacion(MENSAJES.FICHA.INVITADOS(evento.capacidadMaxima), [{ campo: 'cantidadInvitados', mensaje: MENSAJES.FICHA.INVITADOS(evento.capacidadMaxima) }]);
    }
  }

  async #serviciosDe(conexion, lista, anteriores = []) {
    const registrados = new Map(anteriores.map((s) => [s.idServicio, s.registrado]));
    const resultado = [];
    for (const item of lista) {
      const servicio = await servicioService.verificarActivo(conexion, Number(item.idServicio), 'servicios');
      resultado.push({ idServicio: servicio.id, servicio: servicio.nombre, cantidad: Number(item.cantidad), registrado: registrados.get(servicio.id) ?? false });
    }
    return resultado;
  }

  /** La tematica del evento sigue a la de su ficha (se guarda desde el objeto Evento). */
  async #guardarTematicaEvento(conexion, evento, nombreTematica) {
    evento.asignarTematica(nombreTematica);
    await conexion.execute('UPDATE evento SET tematica = ? WHERE id_evento = ?', [evento.aFilaBaseDatos().tematica, evento.id]);
  }

  async #guardarEstado(conexion, ficha) {
    const f = ficha.aFilaBaseDatos();
    await conexion.execute('UPDATE ficha_tecnica SET estado = ?, fecha_actualizacion = ? WHERE id_ficha_tecnica = ?', [f.estado, f.fecha_actualizacion, ficha.id]);
  }

  /** RN-27 (lo llama la cancelacion del evento): la ficha no completada queda cancelada. */
  async cancelarPorEvento(conexion, idEvento) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE f.id_evento = ? AND f.estado <> 'completado' FOR UPDATE`, [idEvento]);
    const fichas = filas.map((fila) => FichaTecnica.desdeFila(fila));
    for (const ficha of fichas) {
      ficha.cambiarEstado('cancelado');
      ficha.marcarActualizado();
      await this.#guardarEstado(conexion, ficha);
    }
    return fichas;
  }

  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE f.id_ficha_tecnica = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.FICHA.NO_EXISTE(id));
    return fichaServicioService.cargarEn(FichaTecnica.desdeFila(filas[0]), conexion);
  }

  /**
   * Valida los datos de una ficha nueva. prefijo (p. ej. "fichaTecnica.") se antepone a los campos
   * con error cuando la ficha viene dentro del formulario del evento (2026-12-05).
   * @returns {object} datos con las observaciones limpias
   */
  validarNueva(datos, { prefijo = '', sinEvento = false } = {}) {
    const observaciones = typeof datos?.observaciones === 'string' ? formato.limpiarTexto(datos.observaciones) : datos?.observaciones;
    const e = new ColectorErrores();
    this.#validar(e, { ...datos, ...(sinEvento ? { idEvento: 1 } : {}), observaciones }, true);
    if (prefijo) e.errores.forEach((x) => { x.campo = `${prefijo}${x.campo}`; });
    e.lanzarSiHay('No se pudo registrar la ficha tecnica porque hay datos invalidos.');
    return { ...datos, observaciones: observaciones ?? null };
  }

  /** HU-94 · FR-010, FR-011, RN-24: queda pendiente. */
  async crear(datosCrudos, autor) {
    const datos = this.validarNueva(datosCrudos);
    let id;
    await db.conTransaccion(async (conexion) => {
      const evento = await this.#eventoBloqueado(conexion, Number(datos.idEvento));
      id = await this.crearEn(conexion, evento, datos, autor);
    });
    return this.obtenerPorId(id);
  }

  /** Crea la ficha (ya validada) del evento dentro de una transaccion abierta; devuelve su id. */
  async crearEn(conexion, evento, datos, autor) {
    const ficha = new FichaTecnica({ ...datos, idEvento: evento.id, fechaCreacion: new Date() });
    {
      if (['finalizado', 'cancelado'].includes(evento.estado)) throw AppError.reglaNegocio(MENSAJES.FICHA.EVENTO_CERRADO(evento.estado));
      const [ya] = await conexion.execute('SELECT id_ficha_tecnica FROM ficha_tecnica WHERE id_evento = ?', [ficha.idEvento]);
      if (ya.length > 0) throw AppError.conflicto(MENSAJES.FICHA.YA_TIENE);
      this.#verificarContraEvento(ficha, evento);
      const tematica = await tematicaService.resolver(conexion, datos, autor);
      ficha.asignarTematica(tematica.id, tematica.nombre);
      ficha.asignarServicios(await this.#serviciosDe(conexion, datos.servicios));
      const f = ficha.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
      const [r] = await conexion.execute(`INSERT INTO ficha_tecnica (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      ficha.id = r.insertId;
      await fichaServicioService.guardar(conexion, ficha.id, ficha.servicios);
      await this.#guardarTematicaEvento(conexion, evento, tematica.nombre);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, ficha.id, null, ficha.aInstantanea());
    }
    return ficha.id;
  }

  /** HU-95 · FR-012: ?q (id, evento, tematica o franja), ?evento, ?tematica, ?estado, ?desde, ?hasta */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirId('evento', filtros.evento, { requerido: false });
    e.exigirId('tematica', filtros.tematica, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) {
      const p = patronLike(texto);
      filtro.agregar('(f.id_ficha_tecnica = ? OR ev.nombre LIKE ? OR f.tematica LIKE ? OR f.franja_horaria LIKE ?)', formato.aEnteroONulo(texto) ?? 0, p, p, p);
    }
    filtro.siHay(filtros.evento, 'f.id_evento = ?', Number(filtros.evento));
    filtro.siHay(filtros.tematica, 'f.id_tematica = ?', Number(filtros.tematica));
    filtro.siHay(filtros.estado, 'f.estado = ?');
    filtro.siHay(filtros.desde, 'DATE(f.franja_inicio) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(f.franja_inicio) <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: 'f.franja_inicio ASC', query: filtros });
    const datos = [];
    for (const fila of pagina.filas) datos.push(await fichaServicioService.cargarEn(FichaTecnica.desdeFila(fila)));
    return { ...pagina, datos, busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE f.id_ficha_tecnica = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.FICHA.NO_EXISTE(id));
    return fichaServicioService.cargarEn(FichaTecnica.desdeFila(fila));
  }

  async deEvento(idEvento) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE f.id_evento = ?`, [idEvento]);
    return fila === null ? null : fichaServicioService.cargarEn(FichaTecnica.desdeFila(fila));
  }

  async obtenerDetalle(id) {
    const ficha = await this.obtenerPorId(id);
    const historial = await bitacora.listarPorEntidad(BITACORA.ENTIDAD_FICHA, id);
    return { ...ficha.toJSON(), historial: historial.map((h) => h.toJSON()) };
  }

  /** HU-96 · FR-013, RN-25: solo pendiente o en proceso. */
  async actualizar(id, datosCrudos, autor) {
    const permitidos = ['idTematica', 'tematica', 'franjaInicio', 'franjaFin', 'cantidadInvitados', 'observaciones', 'servicios'];
    const datos = formato.soloCamposPermitidos(datosCrudos, permitidos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(permitidos));
    if (typeof datos.observaciones === 'string') datos.observaciones = formato.limpiarTexto(datos.observaciones);
    const e = new ColectorErrores();
    this.#validar(e, datos, false);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const ficha = await this.obtenerParaEditar(conexion, id);
      if (!ficha.esEditable()) throw AppError.reglaNegocio(MENSAJES.FICHA.NO_EDITABLE(ficha.estado));
      const anterior = ficha.aInstantanea();
      const evento = await this.#eventoBloqueado(conexion, ficha.idEvento);
      ficha.definirFranja(datos.franjaInicio ?? ficha.franjaInicio, datos.franjaFin ?? ficha.franjaFin);
      if (Object.hasOwn(datos, 'cantidadInvitados')) ficha.cantidadInvitados = datos.cantidadInvitados;
      if (Object.hasOwn(datos, 'observaciones')) ficha.observaciones = datos.observaciones;
      this.#verificarContraEvento(ficha, evento);
      if (Object.hasOwn(datos, 'idTematica') || Object.hasOwn(datos, 'tematica')) {
        const tematica = await tematicaService.resolver(conexion, datos, autor);
        ficha.asignarTematica(tematica.id, tematica.nombre);
        await this.#guardarTematicaEvento(conexion, evento, tematica.nombre);
      }
      if (Object.hasOwn(datos, 'servicios')) {
        ficha.asignarServicios(await this.#serviciosDe(conexion, datos.servicios, ficha.servicios));
        await fichaServicioService.guardar(conexion, id, ficha.servicios);
      }
      ficha.marcarActualizado();
      const f = ficha.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE ficha_tecnica SET id_tematica = ?, tematica = ?, franja_inicio = ?, franja_fin = ?, franja_horaria = ?, cantidad_invitados = ?, observaciones = ?,
                fecha_actualizacion = ? WHERE id_ficha_tecnica = ?`,
        [f.id_tematica, f.tematica, f.franja_inicio, f.franja_fin, f.franja_horaria, f.cantidad_invitados, f.observaciones, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, ficha.aInstantanea());
    });
    return this.obtenerDetalle(id);
  }

  /** HU-97 · FR-014, FR-015: nota opcional; completar exige todos los servicios registrados (SC-002). */
  async cambiarEstado(id, datos, autor) {
    const nota = typeof datos?.nota === 'string' ? formato.limpiarTexto(datos.nota) : datos?.nota;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.exigirTexto('nota', nota, { requerido: false, maximo: 200 });
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const ficha = await this.obtenerParaEditar(conexion, id);
      const anterior = ficha.estado;
      if (!ficha.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.FICHA.TRANSICION(anterior, datos.estado));
      if (datos.estado === 'completado') {
        const pendientes = ficha.serviciosPendientes();
        if (pendientes.length > 0) {
          throw new AppError(MENSAJES.FICHA.SERVICIOS_PENDIENTES, HTTP.CONFLICTO, CODIGO_ERROR.REGLA_NEGOCIO, pendientes.map((s) => ({ campo: 'servicios', mensaje: `${s.servicio} x${s.cantidad}` })));
        }
      }
      ficha.cambiarEstado(datos.estado);
      ficha.marcarActualizado();
      await this.#guardarEstado(conexion, ficha);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: ficha.estado, nota: nota ?? null });
    });
    return this.obtenerDetalle(id);
  }

  /** HU-98 · FR-016: agrupado por tematica. */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(f.franja_inicio) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(f.franja_inicio) <= ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY f.tematica, f.franja_inicio`, filtro.parametros);
    const grupos = new Map();
    for (const fila of filas) {
      const ficha = (await fichaServicioService.cargarEn(FichaTecnica.desdeFila(fila))).toJSON();
      const clave = ficha.tematica.nombre ?? 'Sin tematica';
      if (!grupos.has(clave)) grupos.set(clave, { tematica: clave, eventos: 0, detalle: [] });
      const g = grupos.get(clave);
      g.eventos += 1;
      g.detalle.push({ evento: ficha.evento, fecha: ficha.franjaInicio.slice(0, 10), franja: ficha.franjaHoraria, invitados: ficha.cantidadInvitados, estado: ficha.estado, servicios: ficha.servicios });
    }
    return { generadoEn: fechas.aFechaHoraISO(new Date()), total: filas.length, porTematica: [...grupos.values()] };
  }
}

module.exports = new FichaTecnicaService();
