/**
 * services/codigoVinculacion.service.js
 * ---------------------------------------------------------------------
 * Enlaces de un solo uso para vincular Telegram (spec 018, HU-132b, FR-000).
 * Tabla `codigos_vinculacion`: solo se guarda el hash del codigo; generar uno nuevo
 * invalida los anteriores sin usar del mismo titular.
 */

const crypto = require('node:crypto');
const db = require('../config/database');
const { CodigoVinculacion } = require('../models/CodigoVinculacion');
const bitacora = require('./bitacora.service');
const telegram = require('../utils/telegram');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');

const hash = (codigo) => crypto.createHash('sha256').update(String(codigo)).digest('hex');

class CodigoVinculacionService {
  #bitacora(conexion, idUsuario, accion, idVinculo, nuevo) {
    return bitacora.registrar(conexion, { idUsuario, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_VINCULO, idEntidad: idVinculo, valorNuevo: nuevo });
  }

  // ---------------------------------------------------------------- HU-132b
  /** El codigo de vinculacion es de un solo uso. */
  async guardarUso(conexion, codigo) {
    await conexion.execute('UPDATE codigos_vinculacion SET usado = ? WHERE id_codigo = ?', [codigo.aFilaBaseDatos().usado, codigo.id]);
  }

  /** FR-000: genera el enlace de un solo uso (invalida los anteriores sin usar del titular). */
  async generar(tipoTitular, idTitular, autor) {
    if (!telegram.configurado) throw AppError.apiExternaNoDisponible(MENSAJES.TELEGRAM.SIN_CONFIGURAR);
    const codigo = crypto.randomBytes(16).toString('hex');
    const expiraEn = new Date(Date.now() + R.MINUTOS_CODIGO * 60 * 1000);
    await db.conTransaccion(async (conexion) => {
      const [anteriores] = await conexion.execute('SELECT * FROM codigos_vinculacion WHERE tipo_titular = ? AND id_titular = ? AND usado = 0 FOR UPDATE', [tipoTitular, idTitular]);
      for (const anterior of anteriores.map((fila) => CodigoVinculacion.desdeFila(fila))) {
        anterior.marcarUsado();
        await this.guardarUso(conexion, anterior);
      }
      const nuevo = new CodigoVinculacion({ tipoTitular, idTitular, codigoHash: hash(codigo), expiraEn });
      const f = nuevo.aFilaBaseDatos();
      const [r] = await conexion.execute(
        'INSERT INTO codigos_vinculacion (tipo_titular, id_titular, codigo_hash, expira_en, usado, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?)',
        [f.tipo_titular, f.id_titular, f.codigo_hash, f.expira_en, f.usado, f.fecha_creacion]
      );
      nuevo.id = r.insertId;
      await bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_NOTIFICACIONES, accion: 'generar_enlace', entidad: BITACORA.ENTIDAD_VINCULO, idEntidad: null, valorNuevo: { tipoTitular, idTitular } });
    });
    return { enlace: telegram.enlaceInicio(codigo), bot: `@${telegram.usuarioBot}`, expiraEn: fechas.aFechaHoraISO(expiraEn), minutosVigencia: R.MINUTOS_CODIGO };
  }

  /** POST /telegram/vinculos: el usuario autenticado (cliente, empleado o administrador). */
  enlaceParaUsuario(usuario) {
    return this.generar(R.TITULAR.USUARIO, usuario.id, usuario);
  }

  /** Cliente sin cuenta: el personal le muestra el enlace en el mostrador. */
  async enlaceParaCliente(idCliente, autor) {
    const cliente = await db.obtenerUno('SELECT id_cliente, id_usuario, estado FROM clientes WHERE id_cliente = ?', [idCliente]);
    if (cliente === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.NO_EXISTE(idCliente));
    if (cliente.estado !== 'activo') throw AppError.reglaNegocio(MENSAJES.CLIENTE.INACTIVO);
    return cliente.id_usuario
      ? this.generar(R.TITULAR.USUARIO, cliente.id_usuario, autor)
      : this.generar(R.TITULAR.CLIENTE, cliente.id_cliente, autor);
  }
}

module.exports = new CodigoVinculacionService();
