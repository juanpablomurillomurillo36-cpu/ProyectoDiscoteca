/** services/clientes.service.js — spec 007 Clientes y categorías de clientes. */
import { peticion, recurso } from './api.js';

export const clientes = Object.freeze({
  ...recurso('/clientes'),
  generarQr: (id) => peticion('POST', `/clientes/${id}/qr`),
  reporte: (query) => peticion('GET', '/reportes/clientes', { query })
});

export const categoriasClientes = recurso('/categorias-clientes');

/** Perfil del cliente autenticado (/clientes/me). */
export const miPerfil = Object.freeze({
  obtener: () => peticion('GET', '/clientes/me'),
  actualizar: (datos) => peticion('PUT', '/clientes/me', { cuerpo: datos }),
  qr: () => peticion('GET', '/clientes/me/qr')
});
