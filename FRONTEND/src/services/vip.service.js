/** services/vip.service.js — spec 008 Clientes VIP. */
import { peticion, recurso } from './api.js';

export const clientesVip = Object.freeze({
  ...recurso('/clientes-vip'),
  agregarAdjunto: (id, datos) => peticion('POST', `/clientes-vip/${id}/adjuntos`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/clientes-vip', { query })
});

export const nivelesVip = recurso('/niveles-vip');
