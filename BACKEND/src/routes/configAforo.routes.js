/**
 * routes/configAforo.routes.js  ->  /api/v1/configuracion
 * ---------------------------------------------------------------------
 * Rutas de la entidad ConfigAforo: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/configAforo.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/configuracion/aforo', autenticar, exigirPermiso(P.AFORO_CONFIGURAR), c.obtener);
router.put('/configuracion/aforo', autenticar, exigirPermiso(P.AFORO_CONFIGURAR), exigirCuerpo, c.actualizar);

module.exports = router;
