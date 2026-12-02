/**
 * routes/tematica.routes.js  ->  /api/v1/tematicas, /api/v1/indicadores
 * ---------------------------------------------------------------------
 * Rutas de la entidad Tematica: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/tematica.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/tematicas', autenticar, exigirPermiso(P.FICHAS_VER), c.listar);
router.post('/tematicas', autenticar, exigirPermiso(P.FICHAS_CREAR), exigirCuerpo, c.crear);
router.get('/indicadores/top-tematicas', autenticar, exigirPermiso(P.INDICADORES_VER), c.topTematicas); // 020 HU-144

module.exports = router;
