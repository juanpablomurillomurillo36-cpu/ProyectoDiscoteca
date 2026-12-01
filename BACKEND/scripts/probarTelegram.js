/**
 * scripts/probarTelegram.js  (npm run telegram:probar)
 * ---------------------------------------------------------------------
 * Prueba EN VIVO (spec 021, C5) contra la Telegram Bot API real con el token de .env.
 * Usa la BD de pruebas (DB_NAME_TEST; ejecute antes npm run db:reset:test) y apaga el correo real.
 * Pasos:
 *   1. estado del bot en vivo (getMe) y segunda consulta desde la cache;
 *   2. enlace de vinculacion como la clienta semilla Valentina: abralo y pulse «Iniciar»;
 *   3. aviso del sistema (debe llegar por Telegram);
 *   4. campana con foto y boton «Darme de baja»: pulselo.
 */

const path = require('node:path');

const BACKEND = path.resolve(__dirname, '..');
require('dotenv').config({ path: path.join(BACKEND, '.env'), quiet: true });
process.env.NODE_ENV = 'development';
process.env.SMTP_HOST = '';
process.env.DB_NAME = process.env.DB_NAME_TEST;

const db = require('../src/config/database');
const notificador = require('../src/utils/notificador');
const telegramService = require('../src/services/vinculoTelegram.service');
const codigoVinculacionService = require('../src/services/codigoVinculacion.service');
const listaService = require('../src/services/listaDestinatarios.service');
const campanaService = require('../src/services/campana.service');

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const autor = { id: 1, email: 'admin@discoteca.local', nombreCompleto: 'Laura Restrepo', tienePermiso: () => true, tieneRol: () => true };
const log = (...a) => console.log(new Date().toLocaleTimeString('es-CO'), ...a);

async function esperarHasta(fn, segundos, etiqueta) {
  for (let i = 0; i < segundos / 2; i += 1) {
    const r = await fn();
    if (r) return r;
    await esperar(2000);
  }
  throw new Error(`Tiempo agotado esperando: ${etiqueta}`);
}

(async () => {
  try {
    const primera = await telegramService.estado({ fresco: true });
    const segunda = await telegramService.estado();
    log(`ESTADO EN VIVO: ${primera.datos.bot.usuario}, latencia ${primera.datos.latenciaMs} ms (enCache=${primera.cache.enCache}); segunda consulta enCache=${segunda.cache.enCache}`);

    await db.ejecutar("UPDATE vinculos_telegram SET estado = 'inactivo', motivo_estado = 'Antes de la prueba en vivo' WHERE tipo_titular = 'usuario' AND id_titular = 4 AND estado = 'activo'");
    notificador.invalidarChats();
    const { enlace, expiraEn } = await codigoVinculacionService.generar('usuario', 4, autor);
    log(`ENLACE: ${enlace}  (vence ${expiraEn})`);

    telegramService.iniciarPolling();
    const vinculo = await esperarHasta(
      () => db.obtenerUno("SELECT chat_id, usuario_telegram FROM vinculos_telegram WHERE tipo_titular = 'usuario' AND id_titular = 4 AND estado = 'activo'"),
      600,
      'que se pulse Iniciar'
    );
    log(`VINCULADO: chat ***${String(vinculo.chat_id).slice(-4)} (@${vinculo.usuario_telegram ?? 'sin usuario'})`);
    await esperar(2000);

    const ok = await notificador.enviar({ para: ['cliente@discoteca.local'], asunto: 'Prueba en vivo: reserva confirmada', texto: 'Tu reserva R-PRUEBA quedó confirmada para el viernes a las 10:00 p. m. (mensaje de prueba del sistema).' });
    const [aviso] = await db.ejecutar("SELECT canal, estado, motivo, id_mensaje_telegram FROM envios WHERE asunto = 'Prueba en vivo: reserva confirmada' ORDER BY id_envio DESC LIMIT 1");
    log(`AVISO SISTEMA: enviado=${ok}`, JSON.stringify(aviso));

    await db.ejecutar('UPDATE clientes SET acepta_promociones = 1 WHERE id_cliente = 1');
    await db.ejecutar("DELETE FROM suscripciones_cliente WHERE id_cliente = 1 AND tipo = 'promocion'");
    const lista = await listaService.crear({ nombre: `Prueba en vivo ${Date.now()}`, tipoNotificacion: 'promocion', miembros: [1] }, autor);
    const en = new Date(Date.now() + 5 * 60000);
    const programada = `${en.toLocaleDateString('en-CA')}T${String(en.getHours()).padStart(2, '0')}:${String(en.getMinutes()).padStart(2, '0')}`;
    const campana = await campanaService.crear(
      {
        tipo: 'promocion',
        titulo: '{{nombre}}, 2x1 en cócteles este viernes',
        cuerpo: 'Prueba en vivo de Ibiza Night Club: 2x1 en cócteles de 9 a 11 p. m. Pulsa «Darme de baja» para probar la baja.',
        imagenUrl: 'https://picsum.photos/id/431/800/500.jpg',
        idLista: lista.id,
        programadaPara: programada
      },
      autor
    );
    const resumen = await campanaService.enviarAhora(campana.id, autor);
    const envios = await db.ejecutar('SELECT canal, estado, motivo, id_mensaje_telegram FROM envios WHERE id_campana = ?', [campana.id]);
    log('CAMPANA:', JSON.stringify(resumen), JSON.stringify(envios));

    log('ESPERANDO_BAJA: pulse «Darme de baja» en la foto');
    const baja = await esperarHasta(
      () => db.obtenerUno("SELECT suscrito, origen FROM suscripciones_cliente WHERE id_cliente = 1 AND tipo = 'promocion' AND suscrito = 0"),
      600,
      'el boton Darme de baja'
    );
    log('BAJA REGISTRADA:', JSON.stringify(baja));
    await esperar(3000);
    log('FIN: todo OK');
  } catch (error) {
    log(`ERROR ${error.estadoHttp ?? ''}:`, error.message);
  } finally {
    telegramService.detenerPolling();
    await esperar(500);
    await db.cerrar().catch(() => {});
    process.exit(0);
  }
})();
