/**
 * routes/configRecordatorio.routes.js  ->  /api/v1/configuracion
 * ---------------------------------------------------------------------
 * Rutas de la entidad ConfigRecordatorio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/configRecordatorio.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/configuracion/recordatorios-eventos', autenticar, exigirPermiso(P.RECORDATORIOS_CONFIGURAR), c.obtener);
router.put('/configuracion/recordatorios-eventos', autenticar, exigirPermiso(P.RECORDATORIOS_CONFIGURAR), exigirCuerpo, c.actualizar);

module.exports = router;
