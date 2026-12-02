/**
 * index.js
 * ---------------------------------------------------------------------
 * PUNTO DE ENTRADA (npm start / npm run dev).
 * Su unica responsabilidad es el ciclo de vida del servidor:
 *   1. verificar que MySQL responda,
 *   2. crear la aplicacion Express,
 *   3. escuchar en el puerto,
 *   4. apagarse de forma ordenada (Ctrl + C).
 */

const config = require('./src/config/env');
const db = require('./src/config/database');
const { crearAplicacion } = require('./src/config/app');
const { COLOR } = require('./src/middleware/logger');

function mostrarBanner() {
  const linea = '='.repeat(62);
  console.log(`\n${COLOR.cian}${linea}${COLOR.reinicio}`);
  console.log(`${COLOR.cian}  discoteca-api  ·  API REST Sistema de Gestion Discoteca${COLOR.reinicio}`);
  console.log(`${COLOR.cian}${linea}${COLOR.reinicio}`);
  console.log(`  Entorno        : ${config.entorno}`);
  console.log(`  Servidor       : http://localhost:${config.puerto}`);
  console.log(`  Recursos       : http://localhost:${config.puerto}/api/v1`);
  console.log(`  Estado salud   : http://localhost:${config.puerto}/api/v1/salud`);
  console.log(`  Base de datos  : ${config.baseDatos.nombre} @ ${config.baseDatos.host}:${config.baseDatos.puerto}`);
  console.log(`  Origenes CORS  : ${config.origenesPermitidos.join(', ')}`);
  console.log(`  Telegram       : ${config.telegram.token ? `@${config.telegram.usuarioBot} (long polling)` : 'sin configurar (solo correo)'}`);
  console.log(`${COLOR.cian}${linea}${COLOR.reinicio}`);
  console.log(`  ${COLOR.gris}Presione Ctrl + C para detener el servidor${COLOR.reinicio}\n`);
}

async function iniciarServidor() {
  try {
    console.log(`${COLOR.gris}Verificando conexion con MySQL...${COLOR.reinicio}`);
    await db.verificarConexion();
    console.log(`${COLOR.verde}Conexion con MySQL establecida.${COLOR.reinicio}`);

    const app = crearAplicacion();
    const servidor = app.listen(config.puerto, mostrarBanner);

    // 005 HU-32 esc. 2: resumen diario/semanal de alertas de stock (revisa cada hora si ya toca).
    // 008 caso limite: condiciones VIP vencidas pasan a inactivas («Vencimiento»).
    const configAlertasStockService = require('./src/services/configAlertasStock.service');
    const clienteVipService = require('./src/services/clienteVip.service');
    const programador = setInterval(() => {
      configAlertasStockService.enviarResumenSiCorresponde().catch((error) => console.error('[ALERTAS]', error.message));
      clienteVipService.expirarVencidas().catch((error) => console.error('[VIP]', error.message));
    }, 60 * 60 * 1000);
    programador.unref();

    // 015 HU-105: recordatorios de actividades de eventos cada 15 minutos.
    const agendaEventos = require('./src/services/agendaEvento.service');
    setInterval(() => {
      agendaEventos.procesarRecordatorios().catch((error) => console.error('[RECORDATORIOS]', error.message));
    }, 15 * 60 * 1000).unref();

    // 018 HU-126 / HU-128: campanas programadas y felicitacion de cumpleanos (revisa cada minuto).
    const campanas = require('./src/services/campana.service');
    const cumpleanos = require('./src/services/configCumpleanos.service');
    setInterval(() => {
      campanas.procesarPendientes().catch((error) => console.error('[CAMPANAS]', error.message));
      cumpleanos.procesar().catch((error) => console.error('[CUMPLEANOS]', error.message));
    }, 60 * 1000).unref();

    // 018 FR-014: mensajes del bot de Telegram por long polling (solo si TELEGRAM_BOT_TOKEN esta configurado).
    const telegramBot = require('./src/services/vinculoTelegram.service');
    telegramBot.iniciarPolling().catch((error) => console.error('[TELEGRAM]', error.message));

    const apagar = (senial) => {
      console.log(`\n${COLOR.amarillo}Senal ${senial} recibida. Cerrando el servidor...${COLOR.reinicio}`);
      servidor.close(async () => {
        await db.cerrar();
        console.log(`${COLOR.verde}Pool de MySQL cerrado. Hasta pronto.${COLOR.reinicio}\n`);
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on('SIGINT', () => apagar('SIGINT'));
    process.on('SIGTERM', () => apagar('SIGTERM'));
  } catch (error) {
    console.error(`\n${COLOR.rojo}No se pudo iniciar el servidor.${COLOR.reinicio}`);
    console.error(`${COLOR.rojo}Motivo: ${error.message}${COLOR.reinicio}\n`);
    console.error('Lista de verificacion:');
    console.error('  1. El servicio MySQL esta encendido?');
    console.error(`  2. Existe la base de datos "${config.baseDatos.nombre}"? (npm run db:reset la crea)`);
    console.error('  3. DB_USER y DB_PASSWORD son correctos en .env?\n');
    process.exit(1);
  }
}

process.on('unhandledRejection', (razon) => {
  console.error(`\n${COLOR.rojo}[unhandledRejection]${COLOR.reinicio}`, razon);
});

iniciarServidor();