/** services/compras.service.js — spec 006 Compras. */
import { peticion, recurso } from './api.js';

export const compras = Object.freeze({
  ...recurso('/compras'),
  detalles: (id) => peticion('GET', `/compras/${id}/detalles`),
  agregarAdjunto: (id, datos) => peticion('POST', `/compras/${id}/adjuntos`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/compras', { query })
});
