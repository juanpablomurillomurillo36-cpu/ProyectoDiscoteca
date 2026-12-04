/**
 * services/telegram.service.js — specs 018 (vínculo), 021 (estado en vivo) y 022
 * (administración del bot). La API propia es la que habla con Telegram: el
 * frontend nunca llama a api.telegram.org ni conoce el token del bot.
 */
import { peticion } from './api.js';

export const telegram = Object.freeze({
  // 021
  estado: (fresco = false) => peticion('GET', '/telegram/estado', { query: fresco ? { fresco: true } : {} }),
  // 018: vínculo propio y de clientes sin cuenta
  miVinculo: () => peticion('GET', '/telegram/vinculos/me'),
  generarMiEnlace: () => peticion('POST', '/telegram/vinculos'),
  desvincularme: () => peticion('DELETE', '/telegram/vinculos/me'),
  enlaceCliente: (idCliente) => peticion('POST', `/telegram/clientes/${idCliente}/vinculos`),
  // 022
  perfilBot: () => peticion('GET', '/telegram/bot'),
  actualizarPerfil: (datos) => peticion('PUT', '/telegram/bot', { cuerpo: datos }),
  actualizarComandos: (comandos) => peticion('PUT', '/telegram/bot/comandos', { cuerpo: { comandos } }),
  cambiarPolling: (activo) => peticion('PATCH', '/telegram/bot/polling', { cuerpo: { activo } }),
  enviarPrueba: (datos) => peticion('POST', '/telegram/bot/mensajes', { cuerpo: datos }),
  vinculos: (query) => peticion('GET', '/telegram/vinculos', { query }),
  desactivarVinculo: (id, motivo) => peticion('PATCH', `/telegram/vinculos/${id}/estado`, { cuerpo: { estado: 'inactivo', motivo } }),
  envios: (query) => peticion('GET', '/telegram/envios', { query })
});
