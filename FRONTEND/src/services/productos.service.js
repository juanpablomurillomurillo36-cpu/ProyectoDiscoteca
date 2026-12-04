/** services/productos.service.js — spec 005 Productos y existencias. */
import { peticion, recurso } from './api.js';

export const productos = Object.freeze({
  ...recurso('/productos'),
  alertas: () => peticion('GET', '/productos/alertas'),
  movimientos: (id, query) => peticion('GET', `/productos/${id}/movimientos`, { query }),
  existenciaInicial: (id, datos) => peticion('POST', `/productos/${id}/existencia-inicial`, { cuerpo: datos }),
  ajustar: (id, datos) => peticion('POST', `/productos/${id}/ajustes`, { cuerpo: datos }),
  limites: (id, datos) => peticion('PATCH', `/productos/${id}/limites`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/inventario', { query })
});

export const alertasStock = Object.freeze({
  obtener: () => peticion('GET', '/configuracion/alertas-stock'),
  guardar: (datos) => peticion('PUT', '/configuracion/alertas-stock', { cuerpo: datos }),
  enviarResumen: () => peticion('POST', '/configuracion/alertas-stock/enviar-resumen')
});
