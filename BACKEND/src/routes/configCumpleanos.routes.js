/**
 * routes/configCumpleanos.routes.js  ->  /api/v1/configuracion
 * ---------------------------------------------------------------------
 * Rutas de la entidad ConfigCumpleanos: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/configCumpleanos.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/configuracion/cumpleanos', autenticar, exigirPermiso(P.NOTIFICACIONES_CUMPLEANOS), c.obtener);
router.put('/configuracion/cumpleanos', autenticar, exigirPermiso(P.NOTIFICACIONES_CUMPLEANOS), exigirCuerpo, c.actualizar);
router.post('/configuracion/cumpleanos/ejecucion', autenticar, exigirPermiso(P.NOTIFICACIONES_CUMPLEANOS), c.ejecutar);

module.exports = router;
