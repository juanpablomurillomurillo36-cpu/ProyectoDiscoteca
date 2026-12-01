/**
 * scripts/db.js
 * ---------------------------------------------------------------------
 * BORRA y vuelve a crear la base de datos, y ejecuta los scripts de
 * database/ en orden (01_schema.sql, 02_datos_prueba.sql).
 * No necesita el cliente "mysql" instalado: usa mysql2.
 *
 *   npm run db:reset        -> base DB_NAME       (desarrollo)
 *   npm run db:reset:test   -> base DB_NAME_TEST  (pruebas)
 *
 * ATENCION: se pierden todos los datos de esa base.
 */

const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const SCRIPTS = ['01_schema.sql', '02_datos_prueba.sql'];

async function reiniciarBaseDatos(nombreBaseDatos) {
  if (!/^[A-Za-z0-9_]+$/.test(nombreBaseDatos ?? '')) {
    throw new Error(`Nombre de base de datos invalido: "${nombreBaseDatos}"`);
  }

  const conexion = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    charset: 'utf8mb4'
  });

  try {
    await conexion.query(`DROP DATABASE IF EXISTS \`${nombreBaseDatos}\``);
    await conexion.query(
      `CREATE DATABASE \`${nombreBaseDatos}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`
    );
    await conexion.query(`USE \`${nombreBaseDatos}\``);

    for (const archivo of SCRIPTS) {
      const sql = fs.readFileSync(path.resolve(__dirname, '..', 'database', archivo), 'utf8');
      await conexion.query(sql);
    }
  } finally {
    await conexion.end();
  }
}

module.exports = { reiniciarBaseDatos };

// Ejecucion directa desde la terminal
if (require.main === module) {
  const esPrueba = process.argv.includes('--test');
  const nombre = esPrueba ? process.env.DB_NAME_TEST : process.env.DB_NAME;

  reiniciarBaseDatos(nombre)
    .then(() => console.log(`Base de datos "${nombre}" creada con ${SCRIPTS.join(' + ')}.`))
    .catch((error) => {
      console.error(`No se pudo crear la base de datos "${nombre}": ${error.message}`);
      process.exit(1);
    });
}
