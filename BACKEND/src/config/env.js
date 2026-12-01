/**
 * config/env.js
 * ---------------------------------------------------------------------
 * Lee el archivo .env UNA sola vez y expone una configuracion congelada.
 * Si falta una variable obligatoria, el proceso se detiene con un mensaje
 * claro en lugar de fallar mas adelante con un error confuso.
 */

const path = require('node:path');

require('dotenv').config({
  path: path.resolve(__dirname, '..', '..', '.env'),
  quiet: true
});

// Fechas y horas en la zona de la discoteca (constitucion, Principio IV).
process.env.TZ = process.env.TZ || 'America/Bogota';

const MENSAJES = require('../utils/mensajes');

function opcional(nombre, valorPorDefecto) {
  const valor = process.env[nombre];
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    return valorPorDefecto;
  }
  return String(valor).trim();
}

function obligatoria(nombre) {
  const valor = opcional(nombre, null);
  if (valor === null) {
    console.error(`\n[CONFIG] ${MENSAJES.SISTEMA.VARIABLE_ENTORNO_FALTANTE(nombre)}\n`);
    process.exit(1);
  }
  return valor;
}

function entera(nombre, valorPorDefecto) {
  const numero = Number.parseInt(opcional(nombre, String(valorPorDefecto)), 10);
  return Number.isNaN(numero) ? valorPorDefecto : numero;
}

function lista(nombre, valorPorDefecto = []) {
  const texto = opcional(nombre, '');
  if (texto === '') return valorPorDefecto;
  return texto
    .split(',')
    .map((parte) => parte.trim())
    .filter((parte) => parte.length > 0);
}

const config = Object.freeze({
  entorno: opcional('NODE_ENV', 'development'),
  puerto: entera('PORT', 3000),

  baseDatos: Object.freeze({
    host: opcional('DB_HOST', 'localhost'),
    puerto: entera('DB_PORT', 3306),
    usuario: obligatoria('DB_USER'),
    clave: opcional('DB_PASSWORD', ''),
    nombre: obligatoria('DB_NAME'),
    limiteConexiones: entera('DB_CONNECTION_LIMIT', 10)
  }),

  jwt: Object.freeze({
    secreto: obligatoria('JWT_SECRET'),
    expiraEn: opcional('JWT_EXPIRES_IN', '8h')
  }),

  origenesPermitidos: lista('CORS_ORIGIN', ['http://localhost:5500']),

  // Direccion del frontend para armar enlaces de los correos (restablecer contrasena, baja de suscripcion).
  urlFrontend: opcional('APP_URL', 'http://localhost:5500'),

  smtp: Object.freeze({
    host: opcional('SMTP_HOST', null),
    puerto: entera('SMTP_PORT', 587),
    usuario: opcional('SMTP_USER', null),
    clave: opcional('SMTP_PASSWORD', null),
    remitente: opcional('SMTP_FROM', 'Discoteca <no-reply@discoteca.local>')
  }),

  // 018: Telegram Bot API (RNF-SEG-08: el token solo en .env). Sin token, todo sale por correo.
  telegram: Object.freeze({
    token: opcional('TELEGRAM_BOT_TOKEN', null),
    usuarioBot: opcional('TELEGRAM_BOT_USERNAME', 'IbizaNightClubBot'),
    pausaPollingSegundos: entera('TELEGRAM_POLLING_SEGUNDOS', 3),
    // C5 / spec 021: limite de espera de cada llamada (las de getUpdates suman su long polling) y vida de la cache
    timeoutMs: entera('TELEGRAM_TIMEOUT_MS', 10000),
    cacheSegundos: entera('TELEGRAM_CACHE_SEGUNDOS', 60)
  }),

  get esDesarrollo() {
    return this.entorno === 'development';
  },

  get esPrueba() {
    return this.entorno === 'test';
  },

  get esProduccion() {
    return this.entorno === 'production';
  }
});

module.exports = config;
