/** services/notificaciones.service.js — spec 018 Notificaciones. */
import { peticion, recurso } from './api.js';

export const campanas = Object.freeze({
  ...recurso('/campanas'),
  enviarAhora: (id) => peticion('POST', `/campanas/${id}/envio`),
  metricas: (query) => peticion('GET', '/campanas/metricas', { query })
});

export const plantillas = Object.freeze({
  ...recurso('/plantillas'),
  duplicar: (id) => peticion('POST', `/plantillas/${id}/duplicado`),
  probar: (id) => peticion('POST', `/plantillas/${id}/prueba`)
});

export const listas = Object.freeze({
  ...recurso('/listas'),
  miembros: (id, datos) => peticion('POST', `/listas/${id}/miembros`, { cuerpo: datos }),
  importar: (id, documentos) => peticion('POST', `/listas/${id}/importacion`, { cuerpo: { documentos } }),
  exportar: (id) => peticion('GET', `/listas/${id}/exportacion`)
});

export const cumpleanos = Object.freeze({
  obtener: () => peticion('GET', '/configuracion/cumpleanos'),
  guardar: (datos) => peticion('PUT', '/configuracion/cumpleanos', { cuerpo: datos }),
  ejecutar: () => peticion('POST', '/configuracion/cumpleanos/ejecucion')
});

/** Preferencias del cliente autenticado y baja pública por enlace. */
export const suscripciones = Object.freeze({
  mias: () => peticion('GET', '/clientes/me/suscripciones'),
  guardar: (datos) => peticion('PUT', '/clientes/me/suscripciones', { cuerpo: datos }),
  darDeBaja: (datos) => peticion('POST', '/suscripciones/baja', { cuerpo: datos, publica: true })
});
