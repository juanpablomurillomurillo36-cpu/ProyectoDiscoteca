/** services/servicios.service.js — spec 010 Servicios (catálogo de servicios de la discoteca). */
import { peticion, recurso } from './api.js';

export const servicios = Object.freeze({
  ...recurso('/servicios'),
  actualizarParcial: (id, datos) => peticion('PATCH', `/servicios/${id}`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/servicios', { query })
});
