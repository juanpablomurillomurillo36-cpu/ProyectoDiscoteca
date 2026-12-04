/** services/reservas.service.js — spec 013 Reservas y espacios. */
import { peticion, recurso } from './api.js';

export const reservas = Object.freeze({
  ...recurso('/reservas'),
  detalles: (id) => peticion('GET', `/reservas/${id}/detalles`),
  reporte: (query) => peticion('GET', '/reportes/reservas', { query })
});

export const espacios = Object.freeze({
  ...recurso('/espacios'),
  disponibles: (query) => peticion('GET', '/espacios/disponibles', { query })
});

/** Reservas del cliente autenticado. */
export const misReservas = Object.freeze({
  listar: (query) => peticion('GET', '/clientes/me/reservas', { query }),
  crear: (datos) => peticion('POST', '/clientes/me/reservas', { cuerpo: datos }),
  cancelar: (id) => peticion('PATCH', `/clientes/me/reservas/${id}/cancelacion`)
});
