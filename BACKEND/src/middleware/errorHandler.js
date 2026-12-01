/**
 * middleware/errorHandler.js
 * ---------------------------------------------------------------------
 * Manejo centralizado de errores:
 *  - capturarAsync: envuelve controladores async y manda el error a next().
 *  - rutaNoEncontrada: 404 para rutas inexistentes.
 *  - manejadorErrores: convierte cualquier error en el sobre { ok:false, error }.
 * Los errores 500 nunca envian trazas al cliente (constitucion, Principio II).
 */

const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { HTTP, CODIGO_ERROR } = require('../utils/constants');
const respuesta = require('../utils/respuesta');
const config = require('../config/env');
const { COLOR } = require('./logger');

/** Traduce los codigos de error de MySQL a AppError entendibles. */
function traducirErrorMySQL(error) {
  switch (error.code) {
    case 'ER_DUP_ENTRY':
      return AppError.conflicto('El registro ya existe. Revise los campos que deben ser unicos.');
    case 'ER_NO_REFERENCED_ROW':
    case 'ER_NO_REFERENCED_ROW_2':
      return new AppError(
        'El registro referenciado no existe. Verifique los identificadores enviados.',
        HTTP.ENTIDAD_NO_PROCESABLE,
        CODIGO_ERROR.LLAVE_FORANEA
      );
    case 'ER_ROW_IS_REFERENCED':
    case 'ER_ROW_IS_REFERENCED_2':
      return new AppError(
        'No se puede eliminar el registro porque otros registros dependen de el.',
        HTTP.CONFLICTO,
        CODIGO_ERROR.LLAVE_FORANEA
      );
    case 'ER_DATA_TOO_LONG':
      return AppError.validacion('Uno de los campos supera el tamano permitido por la base de datos.');
    case 'ER_BAD_NULL_ERROR':
      return AppError.validacion('Falta un campo obligatorio requerido por la base de datos.');
    case 'ECONNREFUSED':
    case 'PROTOCOL_CONNECTION_LOST':
    case 'ER_CON_COUNT_ERROR':
      return AppError.baseDatos('No se pudo conectar con la base de datos.');
    case 'ER_ACCESS_DENIED_ERROR':
      return AppError.baseDatos('Credenciales de base de datos incorrectas. Revise DB_USER y DB_PASSWORD.');
    default:
      return null;
  }
}

function capturarAsync(funcionAsincrona) {
  return function (req, res, next) {
    Promise.resolve(funcionAsincrona(req, res, next)).catch(next);
  };
}

function rutaNoEncontrada(req, res, next) {
  next(
    new AppError(
      MENSAJES.SISTEMA.RUTA_NO_ENCONTRADA(req.method, req.originalUrl),
      HTTP.NO_ENCONTRADO,
      CODIGO_ERROR.RUTA_NO_ENCONTRADA
    )
  );
}

// Express reconoce un manejador de errores porque recibe 4 parametros.
// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, next) {
  let error = err;

  if (!(error instanceof AppError)) {
    if (error instanceof SyntaxError && 'body' in error) {
      error = AppError.solicitudIncorrecta(MENSAJES.SISTEMA.JSON_MAL_FORMADO);
    } else {
      error =
        traducirErrorMySQL(error) ??
        new AppError(MENSAJES.SISTEMA.ERROR_INTERNO, HTTP.ERROR_SERVIDOR, CODIGO_ERROR.INTERNO);
    }
  }

  if (error.estadoHttp >= HTTP.ERROR_SERVIDOR) {
    console.error(`${COLOR.rojo}[ERROR ${error.estadoHttp}]${COLOR.reinicio} ${req.method} ${req.originalUrl}\n`, err.stack || err);
  } else if (config.esDesarrollo) {
    console.warn(`${COLOR.amarillo}[AVISO ${error.estadoHttp}]${COLOR.reinicio} ${req.method} ${req.originalUrl} -> ${error.message}`);
  }

  return respuesta.error(res, {
    estado: error.estadoHttp,
    codigo: error.codigo,
    mensaje: error.message,
    detalles: error.detalles
  });
}

module.exports = { capturarAsync, rutaNoEncontrada, manejadorErrores, traducirErrorMySQL };
