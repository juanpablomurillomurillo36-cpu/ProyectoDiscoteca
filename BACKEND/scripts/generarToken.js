/**
 * scripts/generarToken.js
 * ---------------------------------------------------------------------
 * SOLO DESARROLLO. Firma un JWT para un usuario de la BD, para probar la
 * API en Postman mientras no exista el inicio de sesion (spec 003).
 *
 *   npm run token -- admin@discoteca.local
 *
 * Copie el token y envielo en la cabecera:  Authorization: Bearer <token>
 */

const config = require('../src/config/env');
const db = require('../src/config/database');
const { firmarToken } = require('../src/middleware/autenticacion');

async function main() {
  if (config.esProduccion) {
    throw new Error('Este script no se puede usar en produccion.');
  }
  const email = process.argv[2] ?? 'admin@discoteca.local';
  const usuario = await db.obtenerUno(
    `SELECT u.id_usuario, u.email, r.nombre_rol
     FROM usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol
     WHERE u.email = ?`,
    [email]
  );
  if (usuario === null) {
    throw new Error(`No existe un usuario con email ${email}`);
  }
  console.log(`Usuario: ${usuario.email} (${usuario.nombre_rol}) - expira en ${config.jwt.expiraEn}\n`);
  console.log(firmarToken(usuario.id_usuario));
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.cerrar());
