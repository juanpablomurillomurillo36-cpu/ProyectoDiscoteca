/**
 * utils/AppError.js
 * ---------------------------------------------------------------------
 * Error "operacional": un error esperado (validacion, no encontrado,
 * conflicto...) que el manejador global convierte en respuesta HTTP.
 * Encapsula estado HTTP, codigo y detalles en campos privados.
 */

const { HTTP, CODIGO_ERROR } = require('./constants');

class AppError extends Error {
  #estadoHttp;
  #codigo;
  #detalles;

  constructor(mensaje, estadoHttp = HTTP.ERROR_SERVIDOR, codigo = CODIGO_ERROR.INTERNO, detalles = []) {
    super(mensaje);
    this.name = 'AppError';
    this.#estadoHttp = estadoHttp;
    this.#codigo = codigo;
    this.#detalles = detalles;
    Error.captureStackTrace(this, this.constructor);
  }

  get estadoHttp() {
    return this.#estadoHttp;
  }

  get codigo() {
    return this.#codigo;
  }

  get detalles() {
    return [...this.#detalles];
  }

  // ---------- Fabricas: un metodo por tipo de error ----------

  /** 400: la peticion esta mal formada. */
  static solicitudIncorrecta(mensaje, detalles = []) {
    return new AppError(mensaje, HTTP.SOLICITUD_INCORRECTA, CODIGO_ERROR.SOLICITUD_INCORRECTA, detalles);
  }

  /** 422: los campos no cumplen las validaciones. */
  static validacion(mensaje, detalles = []) {
    return new AppError(mensaje, HTTP.ENTIDAD_NO_PROCESABLE, CODIGO_ERROR.VALIDACION, detalles);
  }

  /** 401: sin token o token invalido. */
  static noAutenticado(mensaje) {
    return new AppError(mensaje, HTTP.NO_AUTENTICADO, CODIGO_ERROR.NO_AUTENTICADO);
  }

  /** 403: autenticado pero sin permiso. */
  static prohibido(mensaje) {
    return new AppError(mensaje, HTTP.PROHIBIDO, CODIGO_ERROR.ACCESO_DENEGADO);
  }

  /** 404 */
  static noEncontrado(mensaje) {
    return new AppError(mensaje, HTTP.NO_ENCONTRADO, CODIGO_ERROR.NO_ENCONTRADO);
  }

  /** 409 por registro duplicado. */
  static conflicto(mensaje) {
    return new AppError(mensaje, HTTP.CONFLICTO, CODIGO_ERROR.DUPLICADO);
  }

  /** 409 por violacion de una regla de negocio (RN-). */
  static reglaNegocio(mensaje) {
    return new AppError(mensaje, HTTP.CONFLICTO, CODIGO_ERROR.REGLA_NEGOCIO);
  }

  /** 502: la API externa respondio con un error o una respuesta invalida. */
  static apiExternaError(mensaje, detalles = []) {
    return new AppError(mensaje, HTTP.PUERTA_ENLACE_INVALIDA, CODIGO_ERROR.API_EXTERNA_ERROR, detalles);
  }

  /** 503: la API externa no esta configurada o no se puede alcanzar. */
  static apiExternaNoDisponible(mensaje, detalles = []) {
    return new AppError(mensaje, HTTP.SERVICIO_NO_DISPONIBLE, CODIGO_ERROR.API_EXTERNA_NO_DISPONIBLE, detalles);
  }

  /** 504: la API externa no respondio dentro del tiempo limite. */
  static apiExternaTiempoAgotado(mensaje, detalles = []) {
    return new AppError(mensaje, HTTP.TIEMPO_AGOTADO_PUERTA, CODIGO_ERROR.API_EXTERNA_TIEMPO_AGOTADO, detalles);
  }

  /** 500 de base de datos. */
  static baseDatos(mensaje) {
    return new AppError(mensaje, HTTP.ERROR_SERVIDOR, CODIGO_ERROR.BASE_DATOS);
  }
}

module.exports = AppError;
