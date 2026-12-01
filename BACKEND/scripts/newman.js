/**
 * scripts/newman.js  (npm run test:api)
 * ---------------------------------------------------------------------
 * Ejecuta la coleccion Postman con Newman contra la API real (Express + MySQL):
 *   1. regenera la coleccion desde las rutas reales (docs/api/generar.js);
 *   2. recrea la BD de pruebas (DB_NAME_TEST) con schema y semilla;
 *   3. siembra lo que en produccion llega por correo: tokenRecuperacion (HU-17) y tokenBaja (HU-132);
 *   4. levanta la API en un puerto libre con un transporte simulado de Telegram
 *      (la prueba contra Telegram real es `npm run telegram:probar`);
 *   5. corre Newman y deja docs/postman/reporte-newman.xml (JUnit) y reporte-newman.json.
 * Sale con codigo 1 si falla alguna asercion.
 */

require('../tests/setupEnv');
const crypto = require('node:crypto');
const path = require('node:path');
const newman = require('newman');
const { generar } = require('../docs/api/generar');
const { reiniciarBaseDatos } = require('./db');

const POSTMAN = path.resolve(__dirname, '..', 'docs', 'postman');

function transporteTelegram(metodo) {
  if (metodo === 'getMe') return { id: 8000000001, is_bot: true, first_name: 'Ibiza Night Club', username: 'IbizaNightClubBot' };
  return { message_id: Math.floor(Math.random() * 1e6) };
}

(async () => {
  if (!generar()) process.exit(1);
  await reiniciarBaseDatos(process.env.DB_NAME_TEST);

  const db = require('../src/config/database');
  const telegram = require('../src/utils/telegram');
  const suscripcionService = require('../src/services/suscripcionCliente.service');
  const { crearAplicacion } = require('../src/config/app');
  telegram.usarTransporte(transporteTelegram);

  const tokenRecuperacion = crypto.randomBytes(32).toString('hex');
  await db.ejecutar(
    "INSERT INTO tokens_recuperacion (id_usuario, token_hash, expira_en, usado, fecha_creacion) SELECT id_usuario, ?, NOW() + INTERVAL 30 MINUTE, 0, NOW() FROM usuarios WHERE nombre_usuario = 'admin2'",
    [crypto.createHash('sha256').update(tokenRecuperacion).digest('hex')]
  );
  const tokenBaja = suscripcionService.tokenBaja(7, 'evento');

  const servidor = crearAplicacion().listen(0);
  const puerto = servidor.address().port;
  console.log(`API de prueba en http://localhost:${puerto}/api/v1 (BD ${process.env.DB_NAME})\n`);

  newman.run(
    {
      collection: require(path.join(POSTMAN, 'discoteca.postman_collection.json')),
      envVar: [
        { key: 'baseUrl', value: `http://localhost:${puerto}/api/v1` },
        { key: 'tokenRecuperacion', value: tokenRecuperacion },
        { key: 'tokenBaja', value: tokenBaja }
      ],
      reporters: ['cli', 'junit', 'json'],
      reporter: {
        cli: { noSummary: false, noFailures: false, showTimestamps: false },
        junit: { export: path.join(POSTMAN, 'reporte-newman.xml') },
        json: { export: path.join(POSTMAN, 'reporte-newman.json') }
      },
      timeoutRequest: 15000
    },
    async (error, resumen) => {
      servidor.close();
      telegram.usarTransporte(null);
      await db.cerrar().catch(() => {});
      if (error) {
        console.error(error);
        process.exit(1);
      }
      const fallas = resumen.run.failures.length;
      const { requests, assertions } = resumen.run.stats;
      console.log(`\nNewman: ${requests.total} peticiones, ${assertions.total} aserciones, ${fallas} fallas.`);
      process.exit(fallas === 0 ? 0 : 1);
    }
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
