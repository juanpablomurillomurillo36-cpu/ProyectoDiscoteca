/** services/puntos.service.js — spec 019 Programa de puntos. */
import { peticion, recurso } from './api.js';

export const puntos = Object.freeze({
  misPuntos: () => peticion('GET', '/clientes/me/puntos'),
  clientes: (query) => peticion('GET', '/puntos/clientes', { query }),
  saldo: (idCliente) => peticion('GET', `/puntos/clientes/${idCliente}`),
  movimientos: (idCliente, query) => peticion('GET', `/puntos/clientes/${idCliente}/movimientos`, { query }),
  canjear: (datos) => peticion('POST', '/puntos/canjes', { cuerpo: datos }),
  reporte: (query) => peticion('GET', '/reportes/puntos', { query })
});

export const recompensas = Object.freeze({
  listar: (query) => peticion('GET', '/puntos/recompensas', { query }),
  obtener: (id) => peticion('GET', `/puntos/recompensas/${id}`),
  crear: (datos) => peticion('POST', '/puntos/recompensas', { cuerpo: datos }),
  actualizar: (id, datos) => peticion('PUT', `/puntos/recompensas/${id}`, { cuerpo: datos })
});

export const reglasPuntos = Object.freeze({
  listar: (query) => peticion('GET', '/puntos/reglas', { query }),
  crear: (datos) => peticion('POST', '/puntos/reglas', { cuerpo: datos }),
  actualizar: (id, datos) => peticion('PUT', `/puntos/reglas/${id}`, { cuerpo: datos })
});
