/**
 * services/suscripcionCliente.service.js
 * ---------------------------------------------------------------------
 * Suscripciones y bajas (spec 018, HU-132, FR-003, FR-012, RN-36):
 *  - sin fila en `suscripciones_cliente` = suscrito;
 *  - promociones y eventos exigen ademas `clientes.acepta_promociones` (RNF-PRI-01);
 *  - baja desde Telegram (boton y /baja), desde el enlace del correo (token
 *    firmado, sin iniciar sesion: RNF-PRI-04) y desde el perfil del cliente.
 * Tambien expone el SQL comun de destinatarios (canal de cada cliente).
 */

const crypto = require('node:crypto');
const db = require('../config/database');
const bitacora = require('./bitacora.service');
const { SuscripcionCliente } = require('../models/SuscripcionCliente');
const config = require('../config/env');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');

/** chat_id del vinculo activo del cliente (como cliente o con su cuenta de usuario). */
const CHAT_CLIENTE_SQL = `(SELECT v.chat_id FROM vinculos_telegram v WHERE v.estado = 'activo'
   AND ((v.tipo_titular = 'cliente' AND v.id_titular = c.id_cliente) OR (v.tipo_titular = 'usuario' AND v.id_titular = c.id_usuario))
   ORDER BY v.vinculado_en DESC LIMIT 1)`;

const COLUMNAS_DESTINATARIO = `c.id_cliente, c.primer_nombre, c.primer_apellido, c.email, c.fecha_nacimiento, c.estado, c.acepta_promociones, ${CHAT_CLIENTE_SQL} AS chat_id`;

/** Condicion SQL de baja para un tipo (1 parametro: el tipo). */
const DADO_DE_BAJA_SQL = 'EXISTS (SELECT 1 FROM suscripciones_cliente s WHERE s.id_cliente = c.id_cliente AND s.tipo = ? AND s.suscrito = 0)';

class SuscripcionService {
  get CHAT_CLIENTE_SQL() {
    return CHAT_CLIENTE_SQL;
  }

  get COLUMNAS_DESTINATARIO() {
    return COLUMNAS_DESTINATARIO;
  }

  /** RN-36: SQL (con un parametro, el tipo) de los clientes que pueden recibir ese tipo. */
  condicionElegible(tipo) {
    const autorizacion = tipo === 'cumpleanos' ? '' : ' AND c.acepta_promociones = 1';
    return { sql: `c.estado = 'activo'${autorizacion} AND NOT ${DADO_DE_BAJA_SQL}`, parametros: [tipo] };
  }

  /** Motivo por el que un cliente NO recibe el tipo (o null si si lo recibe). */
  async motivoExclusion(fila, tipo) {
    if (fila.estado !== 'activo') return MENSAJES.SUSCRIPCION.MOTIVO_INACTIVO;
    if (tipo !== 'cumpleanos' && Number(fila.acepta_promociones) !== 1) return MENSAJES.SUSCRIPCION.MOTIVO_SIN_AUTORIZACION;
    const baja = await db.obtenerUno('SELECT 1 AS si FROM suscripciones_cliente WHERE id_cliente = ? AND tipo = ? AND suscrito = 0', [fila.id_cliente, tipo]);
    return baja ? MENSAJES.SUSCRIPCION.MOTIVO_BAJA : null;
  }

  // ---------------------------------------------------------------- token del enlace de baja

  #firma(texto) {
    return crypto.createHmac('sha256', config.jwt.secreto).update(`baja:${texto}`).digest('base64url').slice(0, 32);
  }

  tokenBaja(idCliente, tipo) {
    const carga = Buffer.from(`${idCliente}.${tipo}`).toString('base64url');
    return `${carga}.${this.#firma(`${idCliente}.${tipo}`)}`;
  }

  /** RNF-PRI-04: enlace del correo de respaldo (pagina publica del frontend que llama a POST /suscripciones/baja). */
  enlaceBaja(idCliente, tipo) {
    return `${config.urlFrontend}/baja?token=${this.tokenBaja(idCliente, tipo)}`;
  }

  #leerToken(token) {
    const [carga, firma] = String(token ?? '').split('.');
    if (!carga || !firma) return null;
    const texto = Buffer.from(carga, 'base64url').toString('utf8');
    const esperada = this.#firma(texto);
    if (firma.length !== esperada.length || !crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
    const [id, tipo] = texto.split('.');
    if (!/^\d+$/.test(id) || !R.TIPOS_SUSCRIPCION.includes(tipo)) return null;
    return { idCliente: Number(id), tipo };
  }

  // ---------------------------------------------------------------- bajas y preferencias

  async #guardar(conexion, idCliente, tipo, suscrito, origen) {
    const suscripcion = new SuscripcionCliente({ idCliente, tipo, suscrito, origen });
    const f = suscripcion.aFilaBaseDatos();
    await conexion.execute(
      `INSERT INTO suscripciones_cliente (id_cliente, tipo, suscrito, origen, fecha_actualizacion) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE suscrito = VALUES(suscrito), origen = VALUES(origen), fecha_actualizacion = VALUES(fecha_actualizacion)`,
      [f.id_cliente, f.tipo, f.suscrito, f.origen, f.fecha_actualizacion]
    );
  }

  /** FR-012: baja de un tipo (Telegram, correo o perfil). */
  async darDeBaja(idCliente, tipo, origen) {
    await db.conTransaccion(async (conexion) => {
      await this.#guardar(conexion, idCliente, tipo, false, origen);
      await bitacora.registrar(conexion, { idUsuario: null, modulo: BITACORA.MODULO_NOTIFICACIONES, accion: BITACORA.BAJA, entidad: BITACORA.ENTIDAD_CLIENTE, idEntidad: idCliente, valorNuevo: { tipo, origen } });
    });
    return { idCliente, tipo, suscrito: false };
  }

  /** HU-132 esc. 2: POST /suscripciones/baja?token (publico). */
  async bajaPorToken(token) {
    const datos = this.#leerToken(token);
    if (datos === null) throw AppError.validacion(MENSAJES.SUSCRIPCION.TOKEN_INVALIDO, [{ campo: 'token', mensaje: MENSAJES.SUSCRIPCION.TOKEN_INVALIDO }]);
    const existe = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE id_cliente = ?', [datos.idCliente]);
    if (existe === null) throw AppError.validacion(MENSAJES.SUSCRIPCION.TOKEN_INVALIDO, [{ campo: 'token', mensaje: MENSAJES.SUSCRIPCION.TOKEN_INVALIDO }]);
    const { tipo } = await this.darDeBaja(datos.idCliente, datos.tipo, R.CANAL.CORREO);
    return { tipo, suscrito: false };
  }

  async #clienteDelUsuario(usuario) {
    const fila = await db.obtenerUno('SELECT id_cliente, acepta_promociones FROM clientes WHERE id_usuario = ?', [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    return fila;
  }

  async preferenciasDe(idCliente) {
    const cliente = await db.obtenerUno('SELECT acepta_promociones FROM clientes WHERE id_cliente = ?', [idCliente]);
    const filas = await db.ejecutar('SELECT tipo, suscrito FROM suscripciones_cliente WHERE id_cliente = ?', [idCliente]);
    const porTipo = Object.fromEntries(filas.map((f) => [f.tipo, Number(f.suscrito) === 1]));
    const autoriza = Number(cliente?.acepta_promociones) === 1;
    return {
      promocion: autoriza && (porTipo.promocion ?? true),
      evento: autoriza && (porTipo.evento ?? true),
      cumpleanos: porTipo.cumpleanos ?? true,
      aceptaPromociones: autoriza
    };
  }

  /** HU-132 esc. 3: GET /clientes/me/suscripciones */
  async misSuscripciones(usuario) {
    return this.preferenciasDe((await this.#clienteDelUsuario(usuario)).id_cliente);
  }

  /**
   * HU-132 esc. 3: PUT /clientes/me/suscripciones { promocion?, evento?, cumpleanos? }.
   * Marcar promocion o evento es un consentimiento expreso: activa acepta_promociones (RNF-PRI-01).
   */
  async actualizarMias(usuario, datos) {
    const e = new ColectorErrores();
    const presentes = R.TIPOS_SUSCRIPCION.filter((t) => datos && Object.hasOwn(datos, t));
    if (presentes.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(R.TIPOS_SUSCRIPCION));
    presentes.forEach((t) => e.exigirBooleano(t, datos[t]));
    e.lanzarSiHay();
    const cliente = await this.#clienteDelUsuario(usuario);
    await db.conTransaccion(async (conexion) => {
      for (const tipo of presentes) await this.#guardar(conexion, cliente.id_cliente, tipo, datos[tipo], 'perfil');
      if (presentes.some((t) => t !== 'cumpleanos' && datos[t] === true)) {
        // Carga perezosa: evita un ciclo de dependencias con cliente.service.
        const clienteService = require('./cliente.service');
        const ficha = await clienteService.obtenerParaEditar(conexion, cliente.id_cliente);
        ficha.aceptaPromociones = true;
        await clienteService.guardarMarcas(conexion, ficha);
      }
      await bitacora.registrar(conexion, { idUsuario: usuario.id, modulo: BITACORA.MODULO_NOTIFICACIONES, accion: BITACORA.ACTUALIZAR, entidad: BITACORA.ENTIDAD_CLIENTE, idEntidad: cliente.id_cliente, valorNuevo: Object.fromEntries(presentes.map((t) => [t, datos[t]])) });
    });
    return this.preferenciasDe(cliente.id_cliente);
  }
}

module.exports = new SuscripcionService();
