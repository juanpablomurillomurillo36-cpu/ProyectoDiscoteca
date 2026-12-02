/**
 * models/Acceso.js
 * ---------------------------------------------------------------------
 * RegistroAcceso (spec 003). Tabla `accesos`.
 *
 *   columna BD          <->  propiedad API
 *   id_acceso                id
 *   id_usuario               idUsuario        (null si el usuario no existe)
 *   usuario_ingresado        usuarioIngresado
 *   tipo_accion              tipoAccion       (login, logout, recuperar_password, restablecer_password)
 *   fecha_hora               fechaHora
 *   resultado                exitoso          ('exitoso' | 'fallido' -> boolean)
 *   ip_origen                ip
 *   tipo_dispositivo         tipoDispositivo  (movil, tableta, escritorio, desconocido)
 */

const fechas = require('../utils/fechas');
const { REGLAS_ACCESO } = require('../utils/constants');

class Acceso {
  #id;
  #idUsuario;
  #usuarioIngresado;
  #tipoAccion;
  #fechaHora;
  #exitoso;
  #ip;
  #tipoDispositivo;
  #nombreUsuario;

  constructor({
    id = null,
    idUsuario = null,
    usuarioIngresado = null,
    tipoAccion,
    fechaHora = new Date(),
    exitoso = false,
    ip = null,
    tipoDispositivo = null,
    nombreUsuario = null
  }) {
    this.#id = id;
    this.#idUsuario = idUsuario;
    this.#usuarioIngresado = usuarioIngresado;
    this.#tipoAccion = tipoAccion;
    this.#fechaHora = fechaHora;
    this.#exitoso = Boolean(exitoso);
    this.#ip = ip;
    this.#tipoDispositivo = tipoDispositivo;
    this.#nombreUsuario = nombreUsuario;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idUsuario() {
    return this.#idUsuario;
  }

  get tipoAccion() {
    return this.#tipoAccion;
  }

  get exitoso() {
    return this.#exitoso;
  }

  /** User-Agent -> movil | tableta | escritorio | desconocido. */
  static tipoDispositivoDe(userAgent) {
    const ua = String(userAgent ?? '');
    if (ua === '') return 'desconocido';
    if (/iPad|Tablet/i.test(ua)) return 'tableta';
    if (/Mobile|Android|iPhone/i.test(ua)) return 'movil';
    return 'escritorio';
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Acceso({
      id: fila.id_acceso,
      idUsuario: fila.id_usuario,
      usuarioIngresado: fila.usuario_ingresado,
      tipoAccion: fila.tipo_accion,
      fechaHora: fila.fecha_hora,
      exitoso: fila.resultado === REGLAS_ACCESO.RESULTADO.EXITOSO,
      ip: fila.ip_origen,
      tipoDispositivo: fila.tipo_dispositivo,
      nombreUsuario: fila.nombre_usuario ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      id_usuario: this.#idUsuario,
      usuario_ingresado: this.#usuarioIngresado === null ? null : String(this.#usuarioIngresado).slice(0, 120),
      tipo_accion: this.#tipoAccion,
      fecha_hora: fechas.aFechaHoraMySQL(this.#fechaHora),
      resultado: this.#exitoso ? REGLAS_ACCESO.RESULTADO.EXITOSO : REGLAS_ACCESO.RESULTADO.FALLIDO,
      ip_origen: this.#ip === null ? null : String(this.#ip).slice(0, 45),
      tipo_dispositivo: this.#tipoDispositivo
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idUsuario: this.#idUsuario,
      nombreUsuario: this.#nombreUsuario,
      usuarioIngresado: this.#usuarioIngresado,
      tipoAccion: this.#tipoAccion,
      fechaHora: fechas.aFechaHoraISO(this.#fechaHora),
      exitoso: this.#exitoso,
      ip: this.#ip,
      tipoDispositivo: this.#tipoDispositivo
    };
  }
}

module.exports = { Acceso };
