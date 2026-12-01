/**
 * middleware/validarParametros.js
 * ---------------------------------------------------------------------
 * Validaciones de forma de la peticion (400), antes de llegar al controlador.
 */

const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { esEnteroPositivo } = require('../utils/validadores');

/** Verifica que req.params[nombre] sea entero positivo y lo deja en req.idsValidados. */
function validarIdNumerico(nombreParametro = 'id') {
  return function (req, res, next) {
    const valor = req.params[nombreParametro];
    if (!esEnteroPositivo(valor)) {
      const mensaje = MENSAJES.VALIDACION.ID_INVALIDO(nombreParametro);
      return next(AppError.solicitudIncorrecta(mensaje, [{ campo: nombreParametro, mensaje }]));
    }
    req.idsValidados = { ...(req.idsValidados ?? {}), [nombreParametro]: Number.parseInt(valor, 10) };
    next();
  };
}

/** Rechaza peticiones POST/PUT/PATCH sin cuerpo JSON. */
function exigirCuerpo(req, res, next) {
  const cuerpo = req.body;
  if (cuerpo === null || cuerpo === undefined || typeof cuerpo !== 'object' || Object.keys(cuerpo).length === 0) {
    return next(AppError.solicitudIncorrecta(MENSAJES.VALIDACION.CUERPO_VACIO));
  }
  next();
}

module.exports = { validarIdNumerico, exigirCuerpo };
