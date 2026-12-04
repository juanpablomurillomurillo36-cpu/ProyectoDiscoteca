/**
 * services/botTelegram.service.js
 * ---------------------------------------------------------------------
 * Administracion del bot de Telegram desde la aplicacion (spec 022).
 * No tiene tabla propia: el perfil y los comandos viven en Telegram y se
 * consultan en vivo con la Bot API (getMyName, getMyDescription,
 * getMyShortDescription, getMyCommands y sus set*).
 *
 *  HU-149  consultar y editar el perfil del bot (nombre, descripcion, descripcion corta)
 *  HU-150  definir los comandos que muestra el menu del bot
 *  HU-152  activar o detener la recepcion de mensajes (long polling)
 *  HU-153  enviar un mensaje de prueba a un chat vinculado
 * Las fallas de Telegram se traducen a 502/503/504 (spec 021, ClienteTelegram.aError).
 */

const db = require('../config/database');
const telegram = require('../utils/telegram');
const notificador = require('../utils/notificador');
const bitacora = require('./bitacora.service');
const vinculoService = require('./vinculoTelegram.service');
const envioService = require('./envio.service');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_BOT_TELEGRAM: RB, REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');

class BotTelegramService {
  /** 503 si el bot no esta configurado (sin TELEGRAM_BOT_TOKEN). */
  #exigirConfigurado() {
    if (!telegram.configurado) throw AppError.apiExternaNoDisponible(MENSAJES.TELEGRAM.SIN_CONFIGURAR);
  }

  /** Llama a la Bot API y traduce cualquier falla a 502/503/504. */
  async #llamar(metodo, parametros = {}) {
    try {
      return await telegram.llamar(metodo, parametros);
    } catch (error) {
      throw telegram.ClienteTelegram.aError(error);
    }
  }

  #auditar(idUsuario, accion, valorNuevo) {
    return db.conTransaccion((conexion) =>
      bitacora.registrar(conexion, { idUsuario, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_BOT, idEntidad: null, valorNuevo })
    );
  }

  /** GET /telegram/bot · HU-149 esc. 1 */
  async perfil() {
    this.#exigirConfigurado();
    const inicio = Date.now();
    const [yo, nombre, descripcion, corta, comandos] = await Promise.all([
      this.#llamar('getMe'),
      this.#llamar('getMyName'),
      this.#llamar('getMyDescription'),
      this.#llamar('getMyShortDescription'),
      this.#llamar('getMyCommands')
    ]);
    return {
      bot: { id: yo.id, usuario: `@${yo.username}`, esBot: yo.is_bot },
      enlace: `https://t.me/${yo.username}`,
      nombre: nombre?.name ?? yo.first_name ?? '',
      descripcion: descripcion?.description ?? '',
      descripcionCorta: corta?.short_description ?? '',
      comandos: (comandos ?? []).map((c) => ({ comando: c.command, descripcion: c.description })),
      polling: this.#estadoPolling(),
      latenciaMs: Date.now() - inicio
    };
  }

  /** PUT /telegram/bot · HU-149 esc. 2 y 3: solo se envian a Telegram los campos recibidos. */
  async actualizarPerfil(cuerpo = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirTexto('nombre', cuerpo.nombre, { requerido: false, minimo: 1, maximo: RB.MAX_NOMBRE });
    e.exigirTexto('descripcion', cuerpo.descripcion, { requerido: false, maximo: RB.MAX_DESCRIPCION });
    e.exigirTexto('descripcionCorta', cuerpo.descripcionCorta, { requerido: false, maximo: RB.MAX_DESCRIPCION_CORTA });
    const campos = ['nombre', 'descripcion', 'descripcionCorta'].filter((campo) => cuerpo[campo] !== undefined && cuerpo[campo] !== null);
    if (e.esValido && campos.length === 0) e.agregar('nombre', MENSAJES.BOT_TELEGRAM.SIN_CAMBIOS);
    e.lanzarSiHay();
    this.#exigirConfigurado();
    if (cuerpo.nombre !== undefined && cuerpo.nombre !== null) await this.#llamar('setMyName', { name: cuerpo.nombre.trim() });
    if (cuerpo.descripcion !== undefined && cuerpo.descripcion !== null) await this.#llamar('setMyDescription', { description: cuerpo.descripcion });
    if (cuerpo.descripcionCorta !== undefined && cuerpo.descripcionCorta !== null) await this.#llamar('setMyShortDescription', { short_description: cuerpo.descripcionCorta });
    await this.#auditar(usuario.id, BITACORA.CONFIGURAR_BOT, Object.fromEntries(campos.map((c) => [c, cuerpo[c]])));
    return this.perfil();
  }

  /** PUT /telegram/bot/comandos · HU-150: reemplaza la lista; una lista vacia borra el menu. */
  async actualizarComandos(cuerpo = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirLista('comandos', cuerpo.comandos, { minimo: 0 });
    if (e.esValido) {
      if (cuerpo.comandos.length > RB.MAX_COMANDOS) e.agregar('comandos', `Telegram admite como maximo ${RB.MAX_COMANDOS} comandos.`);
      const vistos = new Set();
      cuerpo.comandos.forEach((c, i) => {
        const comando = String(c?.comando ?? '').replace(/^\//, '');
        if (!RB.PATRON_COMANDO.test(comando)) e.agregar(`comandos[${i}].comando`, 'El comando usa de 1 a 32 letras minusculas, numeros o guion bajo (p. ej. ayuda).');
        else if (vistos.has(comando)) e.agregar(`comandos[${i}].comando`, `El comando /${comando} esta repetido.`);
        vistos.add(comando);
        e.exigirTexto(`comandos[${i}].descripcion`, c?.descripcion, { minimo: 1, maximo: RB.MAX_DESCRIPCION_COMANDO });
      });
    }
    e.lanzarSiHay();
    this.#exigirConfigurado();
    const comandos = cuerpo.comandos.map((c) => ({ command: String(c.comando).replace(/^\//, ''), description: c.descripcion.trim() }));
    if (comandos.length === 0) await this.#llamar('deleteMyCommands');
    else await this.#llamar('setMyCommands', { commands: comandos });
    await this.#auditar(usuario.id, BITACORA.CONFIGURAR_BOT, { comandos: comandos.map((c) => c.command) });
    return this.perfil();
  }

  #estadoPolling() {
    return { activo: vinculoService.pollingActivo, ultimaConsulta: fechas.aFechaHoraISO(vinculoService.ultimoPolling) };
  }

  /** PATCH /telegram/bot/polling · HU-152: { activo: true | false } (idempotente). */
  async cambiarPolling(cuerpo = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirBooleano('activo', cuerpo.activo);
    e.lanzarSiHay();
    this.#exigirConfigurado();
    if (cuerpo.activo) {
      // El bucle corre en segundo plano: no se espera (getUpdates tarda hasta 25 s por diseno).
      vinculoService.iniciarPolling().catch((error) => console.error('[TELEGRAM]', error.message));
    } else {
      vinculoService.detenerPolling();
    }
    await this.#auditar(usuario.id, BITACORA.CAMBIAR_POLLING, { activo: cuerpo.activo });
    return { mensaje: cuerpo.activo ? MENSAJES.BOT_TELEGRAM.POLLING_ACTIVO : MENSAJES.BOT_TELEGRAM.POLLING_DETENIDO, datos: this.#estadoPolling() };
  }

  /** POST /telegram/bot/mensajes · HU-153: mensaje de prueba a un vinculo activo; queda en envios (tipo prueba). */
  async enviarPrueba(cuerpo = {}, usuario) {
    const e = new ColectorErrores();
    e.exigirId('idVinculo', cuerpo.idVinculo);
    e.exigirTexto('texto', cuerpo.texto, { minimo: 1, maximo: RB.MAX_TEXTO_PRUEBA });
    e.lanzarSiHay();
    this.#exigirConfigurado();
    const vinculo = await vinculoService.obtener(cuerpo.idVinculo);
    if (!vinculo.estaActivo()) throw AppError.reglaNegocio(MENSAJES.BOT_TELEGRAM.VINCULO_INACTIVO);
    const idCliente = vinculo.tipoTitular === R.TITULAR.CLIENTE ? vinculo.idTitular : null;
    let idMensaje;
    try {
      ({ idMensaje } = await telegram.enviar(vinculo.chatId, { titulo: MENSAJES.BOT_TELEGRAM.TITULO_PRUEBA, cuerpo: cuerpo.texto }));
    } catch (error) {
      const bloqueado = error instanceof telegram.ErrorTelegram && error.bloqueado;
      if (bloqueado) await notificador.desactivarChat(vinculo.chatId);
      await envioService.registrar({
        tipo: R.TIPO_ENVIO.PRUEBA,
        idCliente,
        asunto: MENSAJES.BOT_TELEGRAM.TITULO_PRUEBA,
        resultado: { canal: R.CANAL.TELEGRAM, destino: vinculo.chatId, estado: R.ESTADO_ENVIO.FALLIDO, motivo: bloqueado ? MENSAJES.TELEGRAM.BLOQUEADO : MENSAJES.TELEGRAM.FALLO(error.message), idMensaje: null }
      });
      if (bloqueado) throw AppError.reglaNegocio(MENSAJES.BOT_TELEGRAM.CHAT_BLOQUEADO);
      throw telegram.ClienteTelegram.aError(error);
    }
    const envio = await envioService.registrar({
      tipo: R.TIPO_ENVIO.PRUEBA,
      idCliente,
      asunto: MENSAJES.BOT_TELEGRAM.TITULO_PRUEBA,
      resultado: { canal: R.CANAL.TELEGRAM, destino: vinculo.chatId, estado: R.ESTADO_ENVIO.ENVIADO, motivo: null, idMensaje }
    });
    await this.#auditar(usuario.id, BITACORA.MENSAJE_PRUEBA, { idVinculo: vinculo.id, idMensaje });
    return { envio: envio?.toJSON() ?? null, vinculo: vinculo.aResumenAdmin() };
  }
}

module.exports = new BotTelegramService();
