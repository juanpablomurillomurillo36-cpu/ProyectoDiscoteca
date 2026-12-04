/** services/ventas.service.js — spec 017 Ventas. */
import { peticion } from './api.js';

export const ventas = Object.freeze({
  listar: (query) => peticion('GET', '/ventas', { query }),
  obtener: (id) => peticion('GET', `/ventas/${id}`),
  crear: (datos) => peticion('POST', '/ventas', { cuerpo: datos }),
  cambiarEstado: (id, datos) => peticion('PATCH', `/ventas/${id}/estado`, { cuerpo: datos }),
  detalles: (id) => peticion('GET', `/ventas/${id}/detalles`),
  comprobante: (id) => peticion('GET', `/ventas/${id}/comprobante`),
  enviarComprobante: (id) => peticion('POST', `/ventas/${id}/comprobante/envio`),
  comprobantes: (ids) => peticion('POST', '/ventas/comprobantes', { cuerpo: { ids } }),
  reporte: (query) => peticion('GET', '/reportes/ventas', { query })
});
