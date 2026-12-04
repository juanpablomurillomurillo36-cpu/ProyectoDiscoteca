/** services/usuarios.service.js — spec 002 Gestión de usuarios. */
import { peticion, recurso } from './api.js';

export const usuarios = Object.freeze({
  ...recurso('/usuarios'),
  historial: (id, query) => peticion('GET', `/usuarios/${id}/historial`, { query }),
  cambiarEstadoMasivo: (ids, estado) => peticion('PATCH', '/usuarios/estado', { cuerpo: { ids, estado } }),
  reporte: (query) => peticion('GET', '/reportes/usuarios', { query })
});
