/**
 * routes/envio.routes.js  ->  /api/v1/campanas y /api/v1/telegram/envios (spec 022)
 * ---------------------------------------------------------------------
 * Rutas de la entidad Envio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/campanas', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/envio.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const campanas = express.Router();
campanas.get('/metricas', autenticar, exigirPermiso(P.NOTIFICACIONES_METRICAS), c.metricas);

// 022 HU-154: historial de entregas por Telegram
const telegram = express.Router();
telegram.get('/', autenticar, exigirPermiso(P.TELEGRAM_ADMINISTRAR), c.listar);

module.exports = { campanas, telegram };
