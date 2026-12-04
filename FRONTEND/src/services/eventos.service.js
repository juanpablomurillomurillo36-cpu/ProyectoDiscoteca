/** services/eventos.service.js — specs 014 Eventos y fichas técnicas y 015 Agenda de eventos. */
import { peticion, recurso } from './api.js';

export const eventos = Object.freeze({
  ...recurso('/eventos'),
  asistentes: (id) => peticion('GET', `/eventos/${id}/asistentes`),
  agregarAdjunto: (id, datos) => peticion('POST', `/eventos/${id}/adjuntos`, { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/eventos', { query }),
  /** Cartelera pública (sin token). */
  cartelera: (query) => peticion('GET', '/cartelera', { query, publica: true })
});

export const fichasTecnicas = Object.freeze({
  ...recurso('/fichas-tecnicas'),
  registrarServicio: (id, idServicio, registrado) => peticion('PATCH', `/fichas-tecnicas/${id}/servicios/${idServicio}`, { cuerpo: { registrado } }),
  reporte: (query) => peticion('GET', '/reportes/fichas-tecnicas', { query })
});

export const tematicas = Object.freeze({
  listar: (query) => peticion('GET', '/tematicas', { query }),
  crear: (datos) => peticion('POST', '/tematicas', { cuerpo: datos })
});

export const agendaEventos = Object.freeze({
  ...recurso('/agenda-eventos'),
  asignar: (id, datos) => peticion('PUT', `/agenda-eventos/${id}/asignaciones`, { cuerpo: datos }),
  servicios: (id) => peticion('GET', `/agenda-eventos/${id}/servicios`),
  notificaciones: (id) => peticion('GET', `/agenda-eventos/${id}/notificaciones`),
  reporte: (query) => peticion('GET', '/reportes/agenda-eventos', { query })
});

export const recordatorios = Object.freeze({
  obtener: () => peticion('GET', '/configuracion/recordatorios-eventos'),
  guardar: (datos) => peticion('PUT', '/configuracion/recordatorios-eventos', { cuerpo: datos })
});

/** Fiestas privadas del cliente autenticado (015). */
export const misEventos = Object.freeze({
  listar: (query) => peticion('GET', '/clientes/me/eventos', { query }),
  obtener: (id) => peticion('GET', `/clientes/me/eventos/${id}`),
  crear: (datos) => peticion('POST', '/clientes/me/eventos', { cuerpo: datos }),
  actualizar: (id, datos) => peticion('PUT', `/clientes/me/eventos/${id}`, { cuerpo: datos }),
  servicios: (id, servicios) => peticion('PUT', `/clientes/me/eventos/${id}/servicios`, { cuerpo: { servicios } }),
  cancelar: (id) => peticion('PATCH', `/clientes/me/eventos/${id}/cancelacion`)
});
