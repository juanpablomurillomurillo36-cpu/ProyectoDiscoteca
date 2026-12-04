/** services/proveedores.service.js — spec 004 Proveedores. */
import { peticion, recurso } from './api.js';

export const proveedores = Object.freeze({
  ...recurso('/proveedores'),
  agregarDocumento: (id, datos) => peticion('POST', `/proveedores/${id}/documentos`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/proveedores', { query })
});
