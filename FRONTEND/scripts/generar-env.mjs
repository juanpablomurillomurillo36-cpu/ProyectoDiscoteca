/**
 * scripts/generar-env.mjs
 * Convierte FRONTEND/.env (o .env.example si no existe) en src/env.js, un
 * módulo ES que importa src/config.js. Uso: node scripts/generar-env.mjs
 * Solo usa Node.js; el frontend no tiene dependencias ni npm.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const origen = existsSync(`${raiz}.env`) ? `${raiz}.env` : `${raiz}.env.example`;
const variables = {};
for (const linea of readFileSync(origen, 'utf8').split(/\r?\n/)) {
  const limpia = linea.trim();
  if (!limpia || limpia.startsWith('#') || !limpia.includes('=')) continue;
  const indice = limpia.indexOf('=');
  variables[limpia.slice(0, indice).trim()] = limpia.slice(indice + 1).trim();
}
const contenido = `/**
 * src/env.js — GENERADO por scripts/generar-env.mjs desde ${origen.endsWith('.example') ? '.env.example' : '.env'}.
 * No lo edite a mano: cambie FRONTEND/.env y vuelva a ejecutar el script.
 */
export default Object.freeze(${JSON.stringify(variables, null, 2)});
`;
writeFileSync(`${raiz}src/env.js`, contenido);
console.log(`src/env.js generado desde ${origen} (${Object.keys(variables).length} variables).`);
