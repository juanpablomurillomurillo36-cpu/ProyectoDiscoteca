/**
 * services/campana.service.js
 * ---------------------------------------------------------------------
 * Campanas (spec 018):
 *  HU-126 promociones programadas, unicas o recurrentes (FR-001..FR-003)
 *  HU-127 eventos especiales con imagen y video (FR-004)
 *  HU-130 monitor de envios por canal (FR-009)
 * Cada destinatario elegible (RN-36) recibe Telegram con el boton «Darme de baja»
 * o, como respaldo, un correo con el enlace de baja (RN-37, RN-38b). Los miembros de
 * la lista que no pueden recibirla quedan omitidos con la razon (SC-002: 0 % de bajas).
 * El envio sale fuera de la transaccion (red): la campana se reclama pasando a
 * `enviando` con un UPDATE condicional, asi dos procesos no la envian dos veces.
 *
 * Felicitacion de cumpleanos (spec 018, HU-128, FR-005, FR-006)
 */

const db = require('../config/database');
const { Campana } = require('../models/Campana');
const { Envio } = require('../models/Envio');
const { PlantillaMensaje } = require('../models/PlantillaMensaje');
const bitacora = require('./bitacora.service');
const listaService = require('./listaDestinatarios.service');
const plantillaService = require('./plantillaMensaje.service');
const suscripcionService = require('./suscripcionCliente.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_NOTIFICACION: R, PERMISOS, BITACORA } = require('../utils/constants');
const envioService = require('./envio.service');

const COLUMNAS = 'k.*, l.nombre AS nombre_lista';
const DESDE = 'campanas k LEFT JOIN listas_destinatarios l ON l.id_lista = k.id_lista';
const URL = { patron: /^https?:\/\/\S+$/, ejemplo: 'https://...' };
const { ESTADO_CAMPANA: ESTADO, ESTADO_ENVIO } = R;

class CampanaService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_CAMPANA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #limpiar(datos) {
    const limpio = { ...datos };
    if (typeof limpio.titulo === 'string') limpio.titulo = formato.limpiarTexto(limpio.titulo);
    if (typeof limpio.cuerpo === 'string') limpio.cuerpo = limpio.cuerpo.trim();
    return limpio;
  }

  #validar(datos, completo) {
    const e = new ColectorErrores();
    if (completo) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS_CAMPANA);
    const sinPlantilla = datos.idPlantilla === undefined || datos.idPlantilla === null;
    if (completo || Object.hasOwn(datos, 'titulo')) e.exigirTexto('titulo', datos.titulo, { requerido: completo && sinPlantilla, minimo: 3, maximo: 120 });
    if (completo || Object.hasOwn(datos, 'cuerpo')) e.exigirTexto('cuerpo', datos.cuerpo, { requerido: completo && sinPlantilla, minimo: 5, maximo: 3000 });
    e.exigirId('idPlantilla', datos.idPlantilla, { requerido: false });
    e.exigirId('idLista', datos.idLista, { requerido: false });
    e.exigirId('idEvento', datos.idEvento, { requerido: false });
    if (completo && datos.tipo === 'evento' && (datos.idEvento === undefined || datos.idEvento === null)) e.agregar('idEvento', MENSAJES.CAMPANA.EVENTO_REQUERIDO);
    e.exigirTexto('imagenUrl', datos.imagenUrl, { requerido: false, maximo: 500, ...URL });
    e.exigirTexto('videoUrl', datos.videoUrl, { requerido: false, maximo: 500, ...URL });
    if (completo || Object.hasOwn(datos, 'programadaPara')) {
      e.exigirFechaHora('programadaPara', datos.programadaPara, { requerido: completo });
      if (!e.tieneError('programadaPara') && datos.programadaPara && new Date(datos.programadaPara) < new Date(Date.now() - 60 * 1000)) e.agregar('programadaPara', MENSAJES.CAMPANA.FECHA_PASADA);
    }
    e.exigirValorDeLista('recurrencia', datos.recurrencia, R.RECURRENCIAS, { requerido: false });
    for (const campo of ['titulo', 'cuerpo']) {
      const desconocidas = PlantillaMensaje.variablesDesconocidas(datos[campo]);
      if (typeof datos[campo] === 'string' && desconocidas.length) e.agregar(campo, MENSAJES.PLANTILLA.VARIABLE_DESCONOCIDA(desconocidas, R.VARIABLES));
    }
    e.lanzarSiHay('No se pudo programar la campana porque hay datos invalidos.');
  }

  async #evento(idEvento, campo = 'idEvento') {
    const fila = await db.obtenerUno('SELECT id_evento, nombre, fecha, hora_inicio, imagen_url, estado FROM evento WHERE id_evento = ?', [idEvento]);
    if (fila === null) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo, mensaje: MENSAJES.EVENTO.NO_EXISTE(idEvento) }]);
    if (['cancelado', 'finalizado'].includes(fila.estado)) throw AppError.reglaNegocio(MENSAJES.CAMPANA.EVENTO_NO_VIGENTE(fila.estado));
    return fila;
  }

  /** Completa titulo y cuerpo desde la plantilla y verifica lista y evento. */
  async #resolverReferencias(datos, tipo) {
    if (datos.idPlantilla !== undefined && datos.idPlantilla !== null) {
      const plantilla = await plantillaService.utilizable(Number(datos.idPlantilla), tipo);
      datos.titulo = datos.titulo ?? plantilla.titulo;
      datos.cuerpo = datos.cuerpo ?? plantilla.cuerpo;
    }
    if (datos.idLista !== undefined && datos.idLista !== null) await listaService.obtenerPorId(Number(datos.idLista));
    if (datos.idEvento !== undefined && datos.idEvento !== null) {
      const evento = await this.#evento(Number(datos.idEvento));
      datos.imagenUrl = datos.imagenUrl ?? evento.imagen_url ?? undefined;
    }
  }

  /** Guarda el estado y los datos de envio leidos del objeto Campana. */
  async #guardarEstado(conexion, campana) {
    const f = campana.aFilaBaseDatos();
    await conexion.execute(
      'UPDATE campanas SET estado = ?, programada_para = ?, ultimo_envio = ?, envios_realizados = ?, fecha_actualizacion = ? WHERE id_campana = ?',
      [f.estado, f.programada_para, f.ultimo_envio, f.envios_realizados, f.fecha_actualizacion, campana.id]
    );
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE k.id_campana = ? FOR UPDATE`, [id]);
    const campana = Campana.desdeFila(filas[0]);
    if (campana === null) throw AppError.noEncontrado(MENSAJES.CAMPANA.NO_EXISTE(id));
    return campana;
  }

  async obtenerPorId(id) {
    const campana = Campana.desdeFila(await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE k.id_campana = ?`, [id]));
    if (campana === null) throw AppError.noEncontrado(MENSAJES.CAMPANA.NO_EXISTE(id));
    return campana;
  }

  async #resumenEnvios(idCampana) {
    const filas = await db.ejecutar('SELECT estado, canal, COUNT(*) AS n FROM envios WHERE id_campana = ? GROUP BY estado, canal', [idCampana]);
    const n = (estado, canal = undefined) => filas.filter((f) => f.estado === estado && (canal === undefined || f.canal === canal)).reduce((s, f) => s + Number(f.n), 0);
    return {
      enviadosTelegram: n(ESTADO_ENVIO.ENVIADO, R.CANAL.TELEGRAM),
      enviadosCorreo: n(ESTADO_ENVIO.ENVIADO, R.CANAL.CORREO),
      fallidos: n(ESTADO_ENVIO.FALLIDO),
      omitidos: n(ESTADO_ENVIO.OMITIDO)
    };
  }

  /** Detalle con el resumen de envios y los ultimos 50 (HU-126 esc. 2). */
  async obtenerDetalle(id) {
    const campana = await this.obtenerPorId(id);
    const ultimos = await db.ejecutar(
      `SELECT e.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente FROM envios e LEFT JOIN clientes c ON c.id_cliente = e.id_cliente
       WHERE e.id_campana = ? ORDER BY e.fecha DESC, e.id_envio DESC LIMIT 50`,
      [id]
    );
    return { ...campana.toJSON(), resumenEnvios: await this.#resumenEnvios(id), envios: ultimos.map((f) => Envio.desdeFila(f).toJSON()) };
  }

  /** ?q (titulo), ?tipo, ?estado, ?desde, ?hasta (programada_para) */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_CAMPANA, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS_CAMPANA, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    filtro.siHay(texto, 'k.titulo LIKE ?', patronLike(texto));
    filtro.siHay(filtros.tipo, 'k.tipo = ?');
    filtro.siHay(filtros.estado, 'k.estado = ?');
    filtro.siHay(filtros.desde, 'DATE(k.programada_para) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(k.programada_para) <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: 'k.programada_para DESC, k.id_campana DESC', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Campana.desdeFila(f)) };
  }

  #exigirPermisoTipo(tipo, autor) {
    if (tipo === 'evento' && !autor.tienePermiso(PERMISOS.NOTIFICACIONES_EVENTOS)) throw AppError.prohibido(MENSAJES.CAMPANA.SOLO_ADMIN_EVENTOS);
  }

  /** HU-126 esc. 1 · HU-127 */
  async crear(datosCrudos, autor) {
    const datos = this.#limpiar(formato.soloCamposPermitidos(datosCrudos, ['tipo', ...Campana.CAMPOS_EDITABLES]));
    this.#validar(datos, true);
    this.#exigirPermisoTipo(datos.tipo, autor);
    await this.#resolverReferencias(datos, datos.tipo);
    const campana = new Campana({ ...datos, idUsuario: autor.id });
    await db.conTransaccion(async (conexion) => {
      const f = campana.aFilaBaseDatos();
      const columnas = Object.keys(f);
      const [r] = await conexion.execute(`INSERT INTO campanas (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      campana.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, campana.id, null, campana.aInstantanea());
    });
    return this.obtenerDetalle(campana.id);
  }

  /** Solo programada o pausada. */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#limpiar(formato.soloCamposPermitidos(datosCrudos, Campana.CAMPOS_EDITABLES));
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Campana.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    const actual = await this.obtenerPorId(id);
    this.#exigirPermisoTipo(actual.tipo, autor);
    await this.#resolverReferencias(datos, actual.tipo);
    await db.conTransaccion(async (conexion) => {
      const campana = await this.#obtenerParaEditar(conexion, id);
      if (!campana.esEditable()) throw AppError.reglaNegocio(MENSAJES.CAMPANA.NO_EDITABLE(campana.estado));
      const anterior = campana.aInstantanea();
      campana.aplicarCambios(datos);
      const f = campana.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE campanas SET titulo = ?, cuerpo = ?, id_plantilla = ?, id_lista = ?, id_evento = ?, imagen_url = ?, video_url = ?, programada_para = ?, recurrencia = ?, fecha_actualizacion = ?
         WHERE id_campana = ?`,
        [f.titulo, f.cuerpo, f.id_plantilla, f.id_lista, f.id_evento, f.imagen_url, f.video_url, f.programada_para, f.recurrencia, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, campana.aInstantanea());
    });
    return this.obtenerDetalle(id);
  }

  /** programada <-> pausada, y cancelada. */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS_CAMPANA);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const campana = await this.#obtenerParaEditar(conexion, id);
      this.#exigirPermisoTipo(campana.tipo, autor);
      if (!campana.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.CAMPANA.TRANSICION(campana.estado, datos.estado, campana.estadosSiguientes()));
      const anterior = campana.estado;
      campana.cambiarEstado(datos.estado);
      campana.marcarActualizado();
      await this.#guardarEstado(conexion, campana);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: campana.estado });
    });
    return this.obtenerDetalle(id);
  }

  // ---------------------------------------------------------------- envio
  /** Valores de las variables para un cliente (y el evento de la campana). */
  #valores(fila, evento) {
    return {
      nombre: fila.primer_nombre ?? '',
      fecha: evento ? fechas.aFechaISO(evento.fecha) : fechas.hoyISO(),
      hora: evento ? String(evento.hora_inicio).slice(0, 5) : '',
      evento: evento?.nombre ?? '',
      cupon: '',
      beneficio: ''
    };
  }

  /** HU-127: nombre, fecha y hora del evento siempre presentes en el mensaje. */
  #cuerpoEvento(cuerpo, evento) {
    if (!evento || cuerpo.includes(evento.nombre)) return cuerpo;
    return `${cuerpo}\n\n${MENSAJES.CAMPANA.LINEA_EVENTO(evento.nombre, fechas.aFechaISO(evento.fecha), String(evento.hora_inicio).slice(0, 5))}`;
  }

  #botones(campana) {
    const filas = [];
    if (campana.videoUrl) filas.push([{ text: MENSAJES.CAMPANA.BOTON_VIDEO, url: campana.videoUrl }]);
    filas.push([{ text: MENSAJES.TELEGRAM.BOTON_BAJA, callback_data: `${R.CALLBACK_BAJA}${campana.tipo}` }]);
    return filas;
  }

  /** Envia la campana a sus destinatarios y registra cada envio (FR-002). */
  async #enviar(campana) {
    const evento = campana.idEvento ? await db.obtenerUno('SELECT nombre, fecha, hora_inicio FROM evento WHERE id_evento = ?', [campana.idEvento]) : null;
    const resumen = { destinatarios: 0, enviadosTelegram: 0, enviadosCorreo: 0, fallidos: 0, omitidos: 0 };
    for (const { fila, elegible } of await listaService.destinatarios(campana.idLista, campana.tipo)) {
      let resultado;
      if (!elegible) {
        resultado = { canal: null, destino: fila.email ?? null, estado: ESTADO_ENVIO.OMITIDO, motivo: await suscripcionService.motivoExclusion(fila, campana.tipo), idMensaje: null };
      } else {
        resumen.destinatarios += 1;
        const valores = this.#valores(fila, evento);
        const titulo = PlantillaMensaje.rellenar(campana.titulo, valores);
        const cuerpo = this.#cuerpoEvento(PlantillaMensaje.rellenar(campana.cuerpo, valores), evento);
        resultado = await notificador.entregar({
          chatId: fila.chat_id,
          email: fila.email,
          titulo,
          cuerpo: campana.videoUrl && !fila.chat_id ? `${cuerpo}\n\n${MENSAJES.CAMPANA.VIDEO(campana.videoUrl)}` : cuerpo,
          imagenUrl: campana.imagenUrl,
          botones: this.#botones(campana),
          pieCorreo: MENSAJES.SUSCRIPCION.PIE_CORREO(suscripcionService.enlaceBaja(fila.id_cliente, campana.tipo))
        });
      }
      await envioService.registrar({ idCampana: campana.id, tipo: campana.tipo, idCliente: fila.id_cliente, asunto: campana.titulo, resultado });
      if (resultado.estado === ESTADO_ENVIO.ENVIADO) resumen[resultado.canal === R.CANAL.TELEGRAM ? 'enviadosTelegram' : 'enviadosCorreo'] += 1;
      else if (resultado.estado === ESTADO_ENVIO.FALLIDO) resumen.fallidos += 1;
      else resumen.omitidos += 1;
    }
    return resumen;
  }

  /** Reclama, envia y cierra una campana (recurrente -> siguiente fecha). */
  async #procesar(id, ahora, autor = null) {
    // Reclamo: la fila bloqueada garantiza que dos programadores no envien la misma campana.
    const reclamada = await db.conTransaccion(async (conexion) => {
      const pendiente = await this.#obtenerParaEditar(conexion, id);
      if (!pendiente.estaProgramada()) return false;
      pendiente.iniciarEnvio();
      await this.#guardarEstado(conexion, pendiente);
      return true;
    });
    if (!reclamada) return null;
    const campana = await this.obtenerPorId(id);
    let resumen;
    try {
      resumen = await this.#enviar(campana);
    } finally {
      await db.conTransaccion(async (conexion) => {
        const enviada = await this.#obtenerParaEditar(conexion, id);
        enviada.registrarEnvio(ahora);
        await this.#guardarEstado(conexion, enviada);
        await this.#bitacora(conexion, autor, 'enviar', id, { estado: ESTADO.PROGRAMADA }, { estado: enviada.estado, resumen: resumen ?? null });
      });
    }
    // Caso limite: lista vacia por bajas -> enviada con 0 destinatarios y se informa.
    return { idCampana: id, ...resumen, aviso: resumen.destinatarios === 0 ? MENSAJES.CAMPANA.SIN_DESTINATARIOS : null };
  }

  /** Programador (cada minuto): campanas programadas cuya hora ya llego. */
  async procesarPendientes(ahora = new Date()) {
    const filas = await db.ejecutar("SELECT id_campana FROM campanas WHERE estado = 'programada' AND programada_para <= ? ORDER BY programada_para", [fechas.aFechaHoraMySQL(ahora)]);
    const resultados = [];
    for (const { id_campana: id } of filas) {
      const r = await this.#procesar(id, ahora).catch((error) => {
        console.error(`[CAMPANAS] Campana ${id}:`, error.message);
        return null;
      });
      if (r) resultados.push(r);
    }
    return resultados;
  }

  /** POST /campanas/:id/envio: envia ya una campana programada (la recurrente sigue su calendario). */
  async enviarAhora(id, autor) {
    const campana = await this.obtenerPorId(id);
    this.#exigirPermisoTipo(campana.tipo, autor);
    if (campana.estado !== ESTADO.PROGRAMADA) throw AppError.reglaNegocio(MENSAJES.CAMPANA.NO_ENVIABLE(campana.estado));
    const resultado = await this.#procesar(id, new Date(), autor);
    if (resultado === null) throw AppError.reglaNegocio(MENSAJES.CAMPANA.NO_ENVIABLE(ESTADO.ENVIANDO));
    return resultado;
  }
}

module.exports = new CampanaService();
