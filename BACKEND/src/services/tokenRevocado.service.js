/**
 * services/tokenRevocado.service.js
 * ---------------------------------------------------------------------
 * Cierre de sesion (spec 003, HU-18, FR-008). Tabla `tokens_revocados`:
 * el JWT queda revocado en el servidor (el middleware autenticar lo rechaza).
 */

const db = require('../config/database');
const { TokenRevocado } = require('../models/TokenRevocado');
const { REGLAS_ACCESO } = require('../utils/constants');
const accesoService = require('./acceso.service');

const MINUTO = 60 * 1000;

class TokenRevocadoService {
  /** HU-18 · FR-008: revoca el token actual en el servidor. */
  async cerrarSesion(usuario, sesion, contexto) {
    if (sesion?.jti) {
      const revocado = new TokenRevocado({
        jti: sesion.jti,
        idUsuario: usuario.id,
        expiraEn: sesion.expiraEn ?? new Date(Date.now() + 24 * 60 * MINUTO)
      });
      const f = revocado.aFilaBaseDatos();
      await db.ejecutar('INSERT IGNORE INTO tokens_revocados (jti, id_usuario, expira_en, fecha_revocacion) VALUES (?, ?, ?, ?)', [
        f.jti,
        f.id_usuario,
        f.expira_en,
        f.fecha_revocacion
      ]);
    }
    await accesoService.registrar({ idUsuario: usuario.id, usuarioIngresado: usuario.email, tipoAccion: REGLAS_ACCESO.TIPO.LOGOUT, exitoso: true, contexto });
  }
}

module.exports = new TokenRevocadoService();
