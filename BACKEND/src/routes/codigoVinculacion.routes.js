/**
 * routes/codigoVinculacion.routes.js  ->  /api/v1/telegram
 * ---------------------------------------------------------------------
 * Rutas de la entidad CodigoVinculacion: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/codigoVinculacion.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/telegram/vinculos', autenticar, c.generarMiEnlace);
router.post('/telegram/clientes/:id/vinculos', autenticar, id, exigirPermiso(P.TELEGRAM_VINCULAR_CLIENTES), c.generarEnlaceCliente);

module.exports = router;
