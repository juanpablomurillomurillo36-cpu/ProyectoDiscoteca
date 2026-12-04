/** services/roles.service.js — spec 001 Roles y permisos. */
import { peticion, recurso } from './api.js';

export const roles = Object.freeze({
  ...recurso('/roles'),
  permisosDelRol: (id) => peticion('GET', `/roles/${id}/permisos`),
  asignarPermisos: (id, permisos) => peticion('PUT', `/roles/${id}/permisos`, { cuerpo: { permisos } })
});

export const permisos = Object.freeze({
  ...recurso('/permisos'),
  modulos: () => peticion('GET', '/permisos/modulos')
});
