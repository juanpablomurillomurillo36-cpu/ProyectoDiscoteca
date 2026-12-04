/**
 * services/vinculoTelegram.service.js
 * ---------------------------------------------------------------------
 * Vinculos con el bot y actualizaciones recibidas (spec 018):
 *  HU-132b · FR-000  enlace t.me/<bot>?start=<codigo> (un solo uso, 30 min) y desvincular
 *  FR-014            long polling de getUpdates: /start <codigo>, /baja, /ayuda,
 *                    boton «Darme de baja» y bloqueo del bot (my_chat_member = kicked)
 *  FR-002 / RN-37    el bloqueo desactiva el vinculo
 * Solo se guarda el hash SHA-256 del codigo (como los tokens de la spec 003).
 */

const crypto = require('node:crypto');
const db = require('../config/database');
const config = require('../config/env');
const { VinculoTelegram } = require('../models/VinculoTelegram');
const { CodigoVinculacion } = require('../models/CodigoVinculacion');
const bitacora = require('./bitacora.service');
const suscripcionService = require('./suscripcionCliente.service');
const telegram = require('../utils/telegram');
const notificador = require('../utils/notificador');
const CacheTTL = require('../utils/CacheTTL');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { REGLAS_NOTIFICACION: R, REGLAS_BOT_TELEGRAM: RB, BITACORA } = require('../utils/constants');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const codigoVinculacionService = require('./codigoVinculacion.service');

const hash = (codigo) => crypto.createHash('sha256').update(String(codigo)).digest('hex');
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

class VinculoTelegramService {
  #offset = 0;

  #sondeando = false;

  #ultimoPolling = null;

  /** C5: getMe en cache (TELEGRAM_CACHE_SEGUNDOS). */
  #cacheBot = new CacheTTL({ ttlMs: config.telegram.cacheSegundos * 1000, maximo: 1 });

  #bitacora(conexion, idUsuario, accion, idVinculo, nuevo) {
    return bitacora.registrar(conexion, { idUsuario, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_VINCULO, idEntidad: idVinculo, valorNuevo: nuevo });
  }

  async #responder(chatId, cuerpo, botones = null) {
    try {
      await telegram.enviar(chatId, { cuerpo, botones });
    } catch (error) {
      if (error instanceof telegram.ErrorTelegram && error.bloqueado) await notificador.desactivarChat(chatId);
      else console.error('[TELEGRAM] No se pudo responder:', error.message);
    }
  }

  // ---------------------------------------------------------------- spec 021 (C5): estado en vivo
  /**
   * GET /telegram/estado: consulta en vivo getMe (con cache). ?fresco=true la salta.
   * Fallos de la API externa -> 502 / 503 / 504 (ClienteTelegram.aError).
   */
  async estado({ fresco = false } = {}) {
    if (!telegram.configurado) throw AppError.apiExternaNoDisponible(MENSAJES.TELEGRAM.SIN_CONFIGURAR);
    const inicio = Date.now();
    let resultado;
    try {
      resultado = await this.#cacheBot.obtener('getMe', () => telegram.llamar('getMe'), { forzar: fresco });
    } catch (error) {
      throw telegram.ClienteTelegram.aError(error);
    }
    const bot = resultado.valor;
    return {
      datos: {
        bot: { id: bot.id, usuario: `@${bot.username}`, nombre: bot.first_name, esBot: bot.is_bot },
        enlace: `https://t.me/${bot.username}`,
        polling: { activo: this.#sondeando, ultimaConsulta: fechas.aFechaHoraISO(this.#ultimoPolling) },
        latenciaMs: resultado.enCache ? 0 : Date.now() - inicio
      },
      cache: { enCache: resultado.enCache, edadSegundos: resultado.edadSegundos, ttlSegundos: this.#cacheBot.estadisticas().ttlSegundos, chats: notificador.estadisticasCache() }
    };
  }

  /** Guarda estado, razon y fecha de desvinculacion leidos del objeto VinculoTelegram. */
  async #guardarDesvinculo(conexion, vinculo) {
    const f = vinculo.aFilaBaseDatos();
    await conexion.execute('UPDATE vinculos_telegram SET estado = ?, motivo_estado = ?, desvinculado_en = ? WHERE id_vinculo = ?', [
      f.estado,
      f.motivo_estado,
      f.desvinculado_en,
      vinculo.id
    ]);
  }

  async #ultimoVinculo(tipoTitular, idTitular) {
    const fila = await db.obtenerUno('SELECT * FROM vinculos_telegram WHERE tipo_titular = ? AND id_titular = ? ORDER BY vinculado_en DESC, id_vinculo DESC LIMIT 1', [tipoTitular, idTitular]);
    return VinculoTelegram.desdeFila(fila);
  }

  /** GET /telegram/vinculos/me */
  async miVinculo(usuario) {
    const vinculo = await this.#ultimoVinculo(R.TITULAR.USUARIO, usuario.id);
    return { ...(vinculo ? vinculo.toJSON() : { vinculado: false }), bot: `@${telegram.usuarioBot}`, botConfigurado: telegram.configurado };
  }

  /** DELETE /telegram/vinculos/me · HU-132b esc. 4 */
  async desvincular(usuario) {
    const vinculo = await this.#ultimoVinculo(R.TITULAR.USUARIO, usuario.id);
    if (vinculo === null || !vinculo.estaActivo()) throw AppError.noEncontrado(MENSAJES.TELEGRAM.SIN_VINCULO);
    await db.conTransaccion(async (conexion) => {
      vinculo.desvincular(MENSAJES.TELEGRAM.MOTIVO_DESVINCULADO);
      await this.#guardarDesvinculo(conexion, vinculo);
      await this.#bitacora(conexion, usuario.id, BITACORA.DESVINCULAR, vinculo.id, { motivo: MENSAJES.TELEGRAM.MOTIVO_DESVINCULADO });
    });
    notificador.invalidarChats();
    return this.miVinculo(usuario);
  }

  // ---------------------------------------------------------------- spec 022: administracion de vinculos
  /** Nombre del titular: usuario con cuenta o cliente sin cuenta. */
  static #SELECT_ADMIN = `v.*, CASE WHEN v.tipo_titular = 'usuario' THEN CONCAT(u.primer_nombre, ' ', u.primer_apellido)
      ELSE CONCAT(c.primer_nombre, ' ', c.primer_apellido) END AS nombre_titular`;

  static #DESDE_ADMIN = `vinculos_telegram v
      LEFT JOIN usuarios u ON v.tipo_titular = 'usuario' AND u.id_usuario = v.id_titular
      LEFT JOIN clientes c ON v.tipo_titular = 'cliente' AND c.id_cliente = v.id_titular`;

  /** GET /telegram/vinculos · 022 HU-151: ?estado&tipoTitular&q (titular o @usuario) &page&limit */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, RB.ESTADOS_VINCULO, { requerido: false });
    e.exigirValorDeLista('tipoTitular', filtros.tipoTitular, RB.TIPOS_TITULAR, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.estado, 'v.estado = ?');
    filtro.siHay(filtros.tipoTitular, 'v.tipo_titular = ?');
    if (filtros.q) {
      const patron = patronLike(filtros.q);
      filtro.agregar("(v.usuario_telegram LIKE ? OR CONCAT(COALESCE(u.primer_nombre, c.primer_nombre), ' ', COALESCE(u.primer_apellido, c.primer_apellido)) LIKE ?)", patron, patron);
    }
    const pagina = await listarPaginado({
      select: VinculoTelegramService.#SELECT_ADMIN,
      desde: VinculoTelegramService.#DESDE_ADMIN,
      filtro,
      orden: "v.estado = 'activo' DESC, v.vinculado_en DESC, v.id_vinculo DESC",
      query: filtros
    });
    return { ...pagina, datos: pagina.filas.map((fila) => VinculoTelegram.desdeFila(fila).aResumenAdmin()) };
  }

  /** Vinculo por id (con el nombre del titular) o 404. Lo usa tambien botTelegram.service. */
  async obtener(id) {
    const fila = await db.obtenerUno(`SELECT ${VinculoTelegramService.#SELECT_ADMIN} FROM ${VinculoTelegramService.#DESDE_ADMIN} WHERE v.id_vinculo = ?`, [Number(id)]);
    const vinculo = VinculoTelegram.desdeFila(fila);
    if (vinculo === null) throw AppError.noEncontrado(MENSAJES.BOT_TELEGRAM.VINCULO_NO_EXISTE(id));
    return vinculo;
  }

  /** PATCH /telegram/vinculos/:id/estado · 022 HU-151 esc. 2: el Administrador desactiva un vinculo. */
  async cambiarEstado(id, cuerpo = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', cuerpo.estado, RB.ESTADOS_VINCULO);
    e.exigirTexto('motivo', cuerpo.motivo, { requerido: false, maximo: 120 });
    e.lanzarSiHay();
    if (cuerpo.estado !== 'inactivo') throw AppError.validacion(MENSAJES.BOT_TELEGRAM.SOLO_DESVINCULAR, [{ campo: 'estado', mensaje: MENSAJES.BOT_TELEGRAM.SOLO_DESVINCULAR }]);
    const vinculo = await this.obtener(id);
    if (!vinculo.estaActivo()) throw AppError.reglaNegocio(MENSAJES.BOT_TELEGRAM.VINCULO_YA_INACTIVO);
    const motivo = cuerpo.motivo?.trim() || MENSAJES.BOT_TELEGRAM.MOTIVO_ADMIN;
    await db.conTransaccion(async (conexion) => {
      vinculo.desvincular(motivo);
      await this.#guardarDesvinculo(conexion, vinculo);
      await this.#bitacora(conexion, usuario.id, BITACORA.DESVINCULAR, vinculo.id, { motivo, por: 'administrador' });
    });
    notificador.invalidarChats();
    return (await this.obtener(id)).aResumenAdmin();
  }

  /** 022: el panel de administracion lee y cambia el estado del long polling. */
  get pollingActivo() {
    return this.#sondeando;
  }

  get ultimoPolling() {
    return this.#ultimoPolling;
  }

  // ---------------------------------------------------------------- actualizaciones del bot (FR-014)
  /** HU-132b esc. 2 y 3 */
  async #vincular(chatId, usuarioTelegram, codigo) {
    const resultado = await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM codigos_vinculacion WHERE codigo_hash = ? FOR UPDATE', [hash(codigo)]);
      const fila = filas[0];
      const enlace = CodigoVinculacion.desdeFila(fila);
      if (enlace === null || !enlace.estaVigente()) return null;
      enlace.marcarUsado();
      await codigoVinculacionService.guardarUso(conexion, enlace);
      // Un chat pertenece a un solo titular y un titular tiene un solo chat activo.
      const [reemplazados] = await conexion.execute(
        "SELECT * FROM vinculos_telegram WHERE estado = 'activo' AND (chat_id = ? OR (tipo_titular = ? AND id_titular = ?)) FOR UPDATE",
        [chatId, enlace.tipoTitular, enlace.idTitular]
      );
      for (const anterior of reemplazados.map((f) => VinculoTelegram.desdeFila(f))) {
        anterior.desvincular(MENSAJES.TELEGRAM.MOTIVO_REEMPLAZADO);
        await this.#guardarDesvinculo(conexion, anterior);
      }
      const vinculo = new VinculoTelegram({ tipoTitular: enlace.tipoTitular, idTitular: enlace.idTitular, chatId, usuarioTelegram });
      const f = vinculo.aFilaBaseDatos();
      const [r] = await conexion.execute('INSERT INTO vinculos_telegram (tipo_titular, id_titular, chat_id, usuario_telegram, estado, vinculado_en) VALUES (?, ?, ?, ?, ?, ?)', [
        f.tipo_titular,
        f.id_titular,
        f.chat_id,
        f.usuario_telegram,
        f.estado,
        f.vinculado_en
      ]);
      await this.#bitacora(conexion, fila.tipo_titular === R.TITULAR.USUARIO ? fila.id_titular : null, BITACORA.VINCULAR, r.insertId, { tipoTitular: fila.tipo_titular, idTitular: fila.id_titular });
      return r.insertId;
    });
    if (resultado !== null) notificador.invalidarChats();
    await this.#responder(chatId, resultado === null ? MENSAJES.TELEGRAM.CODIGO_INVALIDO_BOT : MENSAJES.TELEGRAM.VINCULADO_BOT);
    return resultado === null ? 'codigo_invalido' : 'vinculado';
  }

  /** Cliente dueno del chat (vinculo como cliente o con su cuenta de usuario). */
  async #clienteDeChat(chatId) {
    const fila = await db.obtenerUno(
      `SELECT COALESCE(IF(v.tipo_titular = 'cliente', v.id_titular, NULL), c.id_cliente) AS id_cliente
       FROM vinculos_telegram v LEFT JOIN clientes c ON v.tipo_titular = 'usuario' AND c.id_usuario = v.id_titular
       WHERE v.chat_id = ? AND v.estado = 'activo' ORDER BY v.vinculado_en DESC LIMIT 1`,
      [chatId]
    );
    return fila?.id_cliente ?? null;
  }

  /** HU-132 esc. 1 */
  async #baja(chatId, tipo = 'promocion') {
    const idCliente = await this.#clienteDeChat(chatId);
    if (idCliente === null) {
      await this.#responder(chatId, MENSAJES.TELEGRAM.BAJA_SIN_CLIENTE_BOT);
      return 'sin_cliente';
    }
    await suscripcionService.darDeBaja(idCliente, tipo, R.CANAL.TELEGRAM);
    await this.#responder(chatId, MENSAJES.TELEGRAM.BAJA_BOT(tipo));
    return 'baja';
  }

  /**
   * Procesa una actualizacion de getUpdates. Las pruebas la llaman directamente.
   * @returns {Promise<string>} accion realizada
   */
  async procesarActualizacion(actualizacion) {
    if (actualizacion?.update_id !== undefined) this.#offset = Math.max(this.#offset, Number(actualizacion.update_id) + 1);

    const miembro = actualizacion?.my_chat_member;
    if (miembro) {
      if (miembro.new_chat_member?.status === 'kicked') {
        await notificador.desactivarChat(miembro.chat.id);
        return 'bloqueado';
      }
      return 'ignorada';
    }

    const callback = actualizacion?.callback_query;
    if (callback) {
      const chatId = callback.message?.chat?.id ?? callback.from?.id;
      let accion = 'ignorada';
      if (String(callback.data ?? '').startsWith(R.CALLBACK_BAJA)) {
        const tipo = callback.data.slice(R.CALLBACK_BAJA.length);
        accion = R.TIPOS_SUSCRIPCION.includes(tipo) ? await this.#baja(chatId, tipo) : 'ignorada';
      }
      await telegram.responderCallback(callback.id, accion === 'baja' ? MENSAJES.TELEGRAM.BAJA_CORTA : MENSAJES.TELEGRAM.LISTO).catch(() => {});
      return accion;
    }

    const mensaje = actualizacion?.message;
    if (!mensaje?.text || mensaje.chat?.type !== 'private') return 'ignorada';
    const chatId = mensaje.chat.id;
    const [comando, argumento] = mensaje.text.trim().split(/\s+/);
    const orden = comando.split('@')[0].toLowerCase();
    if (orden === '/start' && argumento) return this.#vincular(chatId, mensaje.from?.username ?? null, argumento);
    if (orden === '/baja') return this.#baja(chatId);
    if (orden === '/start') {
      await this.#responder(chatId, MENSAJES.TELEGRAM.BIENVENIDA_BOT);
      return 'bienvenida';
    }
    await this.#responder(chatId, MENSAJES.TELEGRAM.AYUDA_BOT);
    return 'ayuda';
  }

  /** FR-014: bucle de long polling (lo arranca index.js si hay token; no se usa en pruebas). */
  async iniciarPolling() {
    if (this.#sondeando || !telegram.configurado) return;
    this.#sondeando = true;
    console.log(`[TELEGRAM] Recibiendo mensajes de @${telegram.usuarioBot} por long polling.`);
    while (this.#sondeando) {
      try {
        const actualizaciones = await telegram.obtenerActualizaciones(this.#offset, 25);
        this.#ultimoPolling = new Date();
        for (const actualizacion of actualizaciones ?? []) {
          await this.procesarActualizacion(actualizacion).catch((error) => console.error('[TELEGRAM] Actualizacion no procesada:', error.message));
        }
      } catch (error) {
        // getUpdates ya espera hasta 25 s por mensajes; la pausa solo evita martillar la API tras un error.
        console.error('[TELEGRAM] getUpdates:', error.message);
        if (this.#sondeando) await esperar(config.telegram.pausaPollingSegundos * 1000);
      }
    }
  }

  detenerPolling() {
    this.#sondeando = false;
  }
}

module.exports = new VinculoTelegramService();
