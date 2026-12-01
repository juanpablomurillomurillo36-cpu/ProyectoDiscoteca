/**
 * routes/intentoFallido.routes.js  ->  /api/v1/ingresos
 * ---------------------------------------------------------------------
 * Rutas de la entidad IntentoFallido: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/intentoFallido.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/ingresos/intentos-fallidos', autenticar, exigirPermiso(P.INGRESOS_VER), c.listar); // solo lectura

module.exports = router;
