/**
 * tests/ayudantes.js
 * Utilidades compartidas por las pruebas de API.
 */

const request = require('supertest');
const { crearAplicacion } = require('../src/config/app');
const db = require('../src/config/database');
const { firmarToken } = require('../src/middleware/autenticacion');

const app = crearAplicacion();

/** Token JWT de un usuario semilla, buscado por email. */
async function tokenDe(email) {
  const fila = await db.obtenerUno('SELECT id_usuario FROM usuarios WHERE email = ?', [email]);
  if (fila === null) throw new Error(`Usuario de prueba inexistente: ${email}`);
  return firmarToken(fila.id_usuario);
}

/** Cliente HTTP autenticado: api(token).get('/api/v1/roles') */
function api(token) {
  const agente = request(app);
  const conToken = (peticion) => (token ? peticion.set('Authorization', `Bearer ${token}`) : peticion);
  return {
    get: (url) => conToken(agente.get(url)),
    post: (url) => conToken(agente.post(url)),
    put: (url) => conToken(agente.put(url)),
    patch: (url) => conToken(agente.patch(url)),
    delete: (url) => conToken(agente.delete(url))
  };
}

/** ids de permisos por nombre: await idsPermisos('pedidos.crear', 'pedidos.ver') */
async function idsPermisos(...nombres) {
  const marcadores = nombres.map(() => '?').join(', ');
  const filas = await db.ejecutar(`SELECT id_permiso, nombre_permiso FROM permisos WHERE nombre_permiso IN (${marcadores})`, nombres);
  const porNombre = new Map(filas.map((f) => [f.nombre_permiso, f.id_permiso]));
  return nombres.map((nombre) => {
    if (!porNombre.has(nombre)) throw new Error(`Permiso de prueba inexistente: ${nombre}`);
    return porNombre.get(nombre);
  });
}

async function idRol(nombre) {
  const fila = await db.obtenerUno('SELECT id_rol FROM roles WHERE nombre_rol = ?', [nombre]);
  return fila?.id_rol ?? null;
}

module.exports = { app, api, db, tokenDe, idsPermisos, idRol };
