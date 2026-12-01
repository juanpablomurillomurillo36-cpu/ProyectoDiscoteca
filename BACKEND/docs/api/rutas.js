/**
 * docs/api/rutas.js
 * ---------------------------------------------------------------------
 * Lista REAL de endpoints, leida de Express en tiempo de ejecucion (no a mano):
 * se envuelven los metodos del Router antes de cargar las rutas y se recorre
 * el arbol de montajes desde /api/v1. La usan el generador de Postman y OpenAPI
 * para exigir que cada endpoint tenga caso de exito y de error.
 */

const Router = require('router');

const METODOS = ['get', 'post', 'put', 'patch', 'delete'];

function instrumentar() {
  if (Router.prototype.__instrumentado) return;
  Router.prototype.__instrumentado = true;
  for (const m of METODOS) {
    const original = Router.prototype[m];
    Router.prototype[m] = function (ruta, ...manejadores) {
      if (typeof ruta === 'string') (this.__rutas ??= []).push({ metodo: m.toUpperCase(), ruta });
      return original.call(this, ruta, ...manejadores);
    };
  }
  const usar = Router.prototype.use;
  Router.prototype.use = function (...args) {
    if (typeof args[0] === 'string') {
      for (const h of args.slice(1)) if (typeof h === 'function' && Array.isArray(h.stack)) (this.__montajes ??= []).push({ ruta: args[0], router: h });
    }
    return usar.apply(this, args);
  };
}

/** Rutas de la app que no son endpoints de la API (documentacion). */
const EXCLUIDAS = new Set(['/', '/api/v1/openapi.json']);

/** @returns {Array<{ metodo, ruta, clave }>} con ruta completa (/api/v1/...) y clave "METODO /ruta". */
function listarRutas() {
  instrumentar();
  // La app real: config/app.js monta cada route con su app.use('/api/v1/...').
  const { crearAplicacion } = require('../../src/config/app');
  const app = crearAplicacion();
  const salida = [];
  const recorrer = (router, prefijo) => {
    for (const r of router.__rutas ?? []) {
      const ruta = `${prefijo}${r.ruta === '/' ? '' : r.ruta}` || '/';
      salida.push({ metodo: r.metodo, ruta, clave: `${r.metodo} ${ruta}` });
    }
    for (const m of router.__montajes ?? []) recorrer(m.router, `${prefijo}${m.ruta}`);
  };
  recorrer(app.router, '');
  // indice y salud se declaran con app.get en config/app.js (infraestructura)
  for (const ruta of ['/api/v1', '/api/v1/salud']) if (!salida.some((r) => r.ruta === ruta)) salida.push({ metodo: 'GET', ruta, clave: `GET ${ruta}` });
  return salida.filter((r) => r.ruta.startsWith('/api/v1') && !EXCLUIDAS.has(r.ruta));
}

module.exports = { listarRutas, instrumentar };
