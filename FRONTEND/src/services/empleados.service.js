/** services/empleados.service.js — specs 011 Empleados y 012 Agenda de empleados. */
import { peticion, recurso } from './api.js';

export const empleados = Object.freeze({
  ...recurso('/empleados'),
  reporte: (query) => peticion('GET', '/reportes/empleados', { query })
});

export const categoriasEmpleados = recurso('/categorias-empleados');

export const agendaEmpleados = Object.freeze({
  ...recurso('/agenda-empleados'),
  reporte: (query) => peticion('GET', '/reportes/agenda-empleados', { query })
});
