/** services/ubicaciones.service.js — departamentos y municipios de Colombia (DIVIPOLA del DANE). Públicos. */
import { peticion } from './api.js';

const cache = new Map();
const unaVez = (clave, pedir) => {
  if (!cache.has(clave)) cache.set(clave, pedir().catch((error) => { cache.delete(clave); throw error; }));
  return cache.get(clave);
};

export const ubicaciones = Object.freeze({
  /** GET /ubicaciones/departamentos → [{ codigo, nombre, totalMunicipios }] */
  departamentos: () => unaVez('departamentos', () => peticion('GET', '/ubicaciones/departamentos', { publica: true })),
  /** GET /ubicaciones/departamentos/:codigo/municipios → [{ codigo, nombre, tipo }] */
  municipios: (codigo) => unaVez(`municipios-${codigo}`, () => peticion('GET', `/ubicaciones/departamentos/${encodeURIComponent(codigo)}/municipios`, { publica: true }))
});
