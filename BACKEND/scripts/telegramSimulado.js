/**
 * scripts/telegramSimulado.js
 * ---------------------------------------------------------------------
 * Transporte de Telegram en memoria para Newman y curl: responde como la Bot API
 * (getMe, perfil, comandos y envios) sin tocar nunca el bot real.
 */

const botSimulado = { name: 'Ibiza Night Club', description: 'Bot de la discoteca', short_description: 'Ibiza Night Club', commands: [{ command: 'start', description: 'Vincular mi cuenta' }] };
function transporteTelegram(metodo, parametros = {}) {
  if (metodo === 'getMe') return { id: 8000000001, is_bot: true, first_name: botSimulado.name, username: 'IbizaNightClubBot' };
  if (metodo === 'getMyName') return { name: botSimulado.name };
  if (metodo === 'getMyDescription') return { description: botSimulado.description };
  if (metodo === 'getMyShortDescription') return { short_description: botSimulado.short_description };
  if (metodo === 'getMyCommands') return botSimulado.commands;
  if (metodo === 'setMyName') return Boolean((botSimulado.name = parametros.name));
  if (metodo === 'setMyDescription') return ((botSimulado.description = parametros.description), true);
  if (metodo === 'setMyShortDescription') return ((botSimulado.short_description = parametros.short_description), true);
  if (metodo === 'setMyCommands') return ((botSimulado.commands = parametros.commands), true);
  if (metodo === 'deleteMyCommands') return ((botSimulado.commands = []), true);
  return { message_id: Math.floor(Math.random() * 1e6) };
}

module.exports = { transporteTelegram };
