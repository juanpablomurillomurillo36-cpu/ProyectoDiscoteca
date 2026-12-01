/**
 * tests/globalSetup.js
 * Una vez por ejecucion de "npm test": recrea la BD de pruebas con el
 * schema y los datos semilla.
 */

require('./setupEnv');
const { reiniciarBaseDatos } = require('../scripts/db');

module.exports = async () => {
  await reiniciarBaseDatos(process.env.DB_NAME_TEST);
};
