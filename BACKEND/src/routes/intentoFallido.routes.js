/**
 * routes/intentoFallido.routes.js  ->  /api/v1/ingresos/intentos-fallidos
 * ---------------------------------------------------------------------
 * Rutas de la entidad IntentoFallido: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/ingresos/intentos-fallidos', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/intentoFallido.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/', autenticar, exigirPermiso(P.INGRESOS_VER), c.listar); // solo lectura

module.exports = router;
