/**
 * routes/envio.routes.js  ->  /api/v1/campanas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Envio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/envio.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/campanas/metricas', autenticar, exigirPermiso(P.NOTIFICACIONES_METRICAS), c.metricas);

module.exports = router;
