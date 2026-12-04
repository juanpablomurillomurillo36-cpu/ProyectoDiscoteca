/** services/entradas.service.js — spec 009 Control de entradas. */
import { peticion } from './api.js';

export const ingresos = Object.freeze({
  listar: (query) => peticion('GET', '/ingresos', { query }),
  registrar: (datos) => peticion('POST', '/ingresos', { cuerpo: datos }),
  registroRapido: (datos) => peticion('POST', '/ingresos/registro-rapido', { cuerpo: datos }),
  salida: (datos) => peticion('POST', '/ingresos/salidas', { cuerpo: datos }),
  ocupacion: () => peticion('GET', '/ingresos/ocupacion'),
  intentosFallidos: (query) => peticion('GET', '/ingresos/intentos-fallidos', { query }),
  reporte: (query) => peticion('GET', '/reportes/ingresos', { query })
});

export const codigosQr = Object.freeze({
  listar: (query) => peticion('GET', '/qr', { query }),
  cambiarEstado: (id, datos) => peticion('PATCH', `/qr/${id}/estado`, { cuerpo: datos }),
  clienteDeToken: (token) => peticion('GET', `/qr/${encodeURIComponent(token)}/cliente`)
});

export const aforo = Object.freeze({
  obtener: () => peticion('GET', '/configuracion/aforo'),
  guardar: (datos) => peticion('PUT', '/configuracion/aforo', { cuerpo: datos })
});
