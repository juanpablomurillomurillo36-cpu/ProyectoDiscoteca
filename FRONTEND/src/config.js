/**
 * src/config.js — configuración del cliente.
 * Lee las variables de entorno del lado cliente (src/env.js, generado desde
 * FRONTEND/.env) y expone la URL base de la API y las rutas de navegación.
 * Las rutas se resuelven con import.meta.url, así funcionan desde cualquier página.
 */
import ENV from './env.js';

const ruta = (relativa) => new URL(relativa, import.meta.url).href;

export const CONFIG = Object.freeze({
  API_URL: String(ENV.API_URL || 'http://localhost:3000/api/v1').replace(/\/+$/, ''),
  TIEMPO_ESPERA_MS: Number(ENV.TIEMPO_ESPERA_MS) || 15000,
  LIMITE_PAGINA: Math.min(Math.max(Number(ENV.LIMITE_PAGINA) || 10, 1), 100),
  NOMBRE_APP: ENV.NOMBRE_APP || 'Ibiza Night Club'
});

/** Pantallas a las que navega el código (login, inicio, acceso denegado). */
export const RUTAS = Object.freeze({
  login: ruta('./pages/acceso/login.html'),
  inicioPanel: ruta('./pages/panel/inicio.html'),
  inicioPublico: ruta('./pages/publico/inicio.html'),
  accesoDenegado: ruta('./pages/acceso/acceso-denegado.html')
});
