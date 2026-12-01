/**
 * tests/setupEnv.js
 * Se ejecuta antes de cada archivo de prueba (y en globalSetup): apunta la
 * app a la BD de pruebas (DB_NAME_TEST) para no tocar nunca la base de
 * desarrollo.
 */

const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

const archivoEnv = path.resolve(__dirname, '..', '.env');
dotenv.config({ path: archivoEnv, quiet: true });

// Se compara con lo que dice el archivo (process.env.DB_NAME ya puede estar sobrescrito).
const enArchivo = fs.existsSync(archivoEnv) ? dotenv.parse(fs.readFileSync(archivoEnv)) : {};
const nombrePrueba = process.env.DB_NAME_TEST;
if (!nombrePrueba || nombrePrueba === enArchivo.DB_NAME) {
  throw new Error('Defina DB_NAME_TEST en .env con un nombre distinto de DB_NAME.');
}

process.env.NODE_ENV = 'test';
process.env.DB_NAME = nombrePrueba;
process.env.SMTP_HOST = ''; // nunca enviar correos reales en pruebas
