/**
 * routes/vinculoTelegram.routes.js  ->  /api/v1/telegram
 * ---------------------------------------------------------------------
 * Rutas de la entidad VinculoTelegram: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/vinculoTelegram.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/telegram/estado', autenticar, exigirPermiso(P.NOTIFICACIONES_METRICAS), c.estado); // spec 021: estado en vivo con cache
router.get('/telegram/vinculos/me', autenticar, c.miVinculo);
router.delete('/telegram/vinculos/me', autenticar, c.desvincular);

module.exports = router;
