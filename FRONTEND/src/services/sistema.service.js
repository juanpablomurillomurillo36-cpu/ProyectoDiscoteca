/** services/sistema.service.js — estado de la API (spec 000): información general y salud. Son públicos. */
import { peticion } from './api.js';

export const sistema = Object.freeze({
  /** GET / → nombre, versión y cantidad de recursos de la API. */
  info: () => peticion('GET', '/', { publica: true }),
  /** GET /salud → API activa y base de datos conectada. */
  salud: () => peticion('GET', '/salud', { publica: true })
});
