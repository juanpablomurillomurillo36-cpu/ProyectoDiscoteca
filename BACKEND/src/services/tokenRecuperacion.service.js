/**
 * services/tokenRecuperacion.service.js
 * ---------------------------------------------------------------------
 * Recuperacion de contrasena (spec 003, HU-16, HU-17, FR-005..FR-007).
 * Tabla `tokens_recuperacion`: enlace de un solo uso; solo se guarda su hash.
 */

const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const config = require('../config/env');
const { TokenRecuperacion } = require('../models/TokenRecuperacion');
const usuarioService = require('./usuario.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { ESTADO, REGLAS_ACCESO, REGLAS_USUARIO } = require('../utils/constants');
const accesoService = require('./acceso.service');

const MINUTO = 60 * 1000;
function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

class TokenRecuperacionService {
  /** FR-006: el enlace es de un solo uso. */
  async #guardarUsoToken(conexion, token) {
    await conexion.execute('UPDATE tokens_recuperacion SET usado = ? WHERE id_token = ?', [token.aFilaBaseDatos().usado, token.id]);
  }

  #validarUsuarioOCorreo(errores, valor, campo = 'usuario') {
    if (typeof valor === 'string' && valor.includes('@')) {
      errores.exigirEmail(campo, valor);
    } else {
      errores.exigirTexto(campo, valor, {
        minimo: REGLAS_USUARIO.NOMBRE_USUARIO_MINIMO,
        maximo: REGLAS_USUARIO.NOMBRE_USUARIO_MAXIMO,
        patron: REGLAS_USUARIO.PATRON_NOMBRE_USUARIO,
        ejemplo: 'nombre de usuario o correo'
      });
    }
  }

  /** HU-16 · FR-005: mismo mensaje exista o no la cuenta (esc. 3). */
  async solicitarRecuperacion(datosCrudos, contexto) {
    const valor = formato.limpiarTexto(datosCrudos?.usuario);
    const errores = new ColectorErrores();
    this.#validarUsuarioOCorreo(errores, valor);
    errores.lanzarSiHay();

    const cuenta = await usuarioService.buscarCuenta(valor.toLowerCase());
    const valida = cuenta !== null && cuenta.estado === ESTADO.ACTIVO;

    if (valida) {
      const token = crypto.randomBytes(32).toString('hex');
      const ahora = new Date();
      const expira = new Date(ahora.getTime() + REGLAS_ACCESO.MINUTOS_ENLACE * MINUTO);
      await db.conTransaccion(async (conexion) => {
        // Un enlace nuevo invalida los anteriores sin usar.
        const [anteriores] = await conexion.execute('SELECT * FROM tokens_recuperacion WHERE id_usuario = ? AND usado = 0 FOR UPDATE', [cuenta.id_usuario]);
        for (const anterior of anteriores.map((fila) => TokenRecuperacion.desdeFila(fila))) {
          anterior.marcarUsado();
          await this.#guardarUsoToken(conexion, anterior);
        }
        const nuevo = new TokenRecuperacion({ idUsuario: cuenta.id_usuario, tokenHash: hashToken(token), expiraEn: expira, fechaCreacion: ahora });
        const f = nuevo.aFilaBaseDatos();
        const [r] = await conexion.execute(
          'INSERT INTO tokens_recuperacion (id_usuario, token_hash, expira_en, usado, fecha_creacion) VALUES (?, ?, ?, ?, ?)',
          [f.id_usuario, f.token_hash, f.expira_en, f.usado, f.fecha_creacion]
        );
        nuevo.id = r.insertId;
      });
      const enlace = `${config.urlFrontend}/restablecer.html?token=${token}`;
      await notificador.enviar({
        para: [cuenta.email],
        asunto: MENSAJES.AUTH.CORREO_RECUPERAR_ASUNTO,
        texto: MENSAJES.AUTH.CORREO_RECUPERAR_TEXTO(cuenta.primer_nombre, enlace, REGLAS_ACCESO.MINUTOS_ENLACE)
      });
    }

    await accesoService.registrar({
      idUsuario: cuenta?.id_usuario ?? null,
      usuarioIngresado: valor,
      tipoAccion: REGLAS_ACCESO.TIPO.RECUPERAR,
      exitoso: valida,
      contexto
    });
    return { vigenciaMinutos: REGLAS_ACCESO.MINUTOS_ENLACE };
  }

  /** HU-17 · FR-006, FR-007, RN-06: enlace vigente y de un solo uso. */
  async restablecer(datosCrudos, contexto) {
    const errores = new ColectorErrores();
    errores.exigirTexto('token', datosCrudos?.token, { maximo: 128 });
    errores.exigirContrasena('contrasena', datosCrudos?.contrasena);
    errores.exigirTexto('confirmacion', datosCrudos?.confirmacion, { maximo: REGLAS_USUARIO.CONTRASENA_MAXIMO });
    if (!errores.tieneError('contrasena') && !errores.tieneError('confirmacion') && datosCrudos.contrasena !== datosCrudos.confirmacion) {
      errores.agregar('confirmacion', MENSAJES.AUTH.CONFIRMACION_DIFERENTE);
    }
    errores.lanzarSiHay();

    const nuevoHash = await bcrypt.hash(datosCrudos.contrasena, REGLAS_USUARIO.COSTO_BCRYPT);

    const cuenta = await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute(
        `SELECT t.id_token, t.id_usuario, t.expira_en, t.usado, u.email, u.primer_nombre
         FROM tokens_recuperacion t INNER JOIN usuarios u ON u.id_usuario = t.id_usuario
         WHERE t.token_hash = ? FOR UPDATE`,
        [hashToken(datosCrudos.token)]
      );
      const fila = filas[0];
      const enlace = TokenRecuperacion.desdeFila(fila);
      if (enlace === null || !enlace.estaVigente()) {
        return null;
      }
      enlace.marcarUsado();
      await this.#guardarUsoToken(conexion, enlace);

      const usuario = await usuarioService.obtenerParaEditar(conexion, enlace.idUsuario);
      usuario.contrasenaHash = nuevoHash;
      usuario.reiniciarIntentos();
      usuario.marcarActualizado();
      await usuarioService.guardarContrasena(conexion, usuario);
      return fila;
    });

    if (cuenta === null) {
      throw AppError.reglaNegocio(MENSAJES.AUTH.ENLACE_INVALIDO);
    }

    await accesoService.registrar({ idUsuario: cuenta.id_usuario, tipoAccion: REGLAS_ACCESO.TIPO.RESTABLECER, exitoso: true, contexto });
    // FR-007: un fallo del correo no deshace el cambio (lo maneja el notificador).
    await notificador.enviar({
      para: [cuenta.email],
      asunto: MENSAJES.AUTH.CORREO_CAMBIO_ASUNTO,
      texto: MENSAJES.AUTH.CORREO_CAMBIO_TEXTO(cuenta.primer_nombre)
    });
  }
}

module.exports = new TokenRecuperacionService();
