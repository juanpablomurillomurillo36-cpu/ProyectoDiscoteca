/**
 * middleware/logger.js
 * ---------------------------------------------------------------------
 * Registro de peticiones con morgan (formato "dev": metodo, ruta, estado
 * y tiempo). En pruebas se silencia para no ensuciar la salida.
 */

const morgan = require('morgan');
const config = require('../config/env');

const COLOR = Object.freeze({
  reinicio: '\x1b[0m',
  gris: '\x1b[90m',
  verde: '\x1b[32m',
  amarillo: '\x1b[33m',
  rojo: '\x1b[31m',
  cian: '\x1b[36m'
});

const registrarPeticion = morgan(config.esProduccion ? 'combined' : 'dev', {
  skip: () => config.esPrueba
});

module.exports = { registrarPeticion, COLOR };
