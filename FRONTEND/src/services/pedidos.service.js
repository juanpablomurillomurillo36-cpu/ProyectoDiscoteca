/** services/pedidos.service.js — spec 016 Pedidos. */
import { peticion, recurso } from './api.js';

export const pedidos = Object.freeze({
  ...recurso('/pedidos'),
  detalles: (id) => peticion('GET', `/pedidos/${id}/detalles`),
  /** { idCliente } o { token } del QR (HU-115). */
  asociarCliente: (id, datos) => peticion('PATCH', `/pedidos/${id}/cliente`, { cuerpo: datos }),
  cobrar: (id, datos) => peticion('POST', `/pedidos/${id}/cobro`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/pedidos', { query })
});

/** Pedidos del cliente autenticado. */
export const misPedidos = Object.freeze({
  listar: (query) => peticion('GET', '/clientes/me/pedidos', { query }),
  obtener: (id) => peticion('GET', `/clientes/me/pedidos/${id}`),
  crear: (datos) => peticion('POST', '/clientes/me/pedidos', { cuerpo: datos }),
  actualizar: (id, datos) => peticion('PUT', `/clientes/me/pedidos/${id}`, { cuerpo: datos })
});
