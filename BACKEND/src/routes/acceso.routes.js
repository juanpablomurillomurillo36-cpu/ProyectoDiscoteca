/**
 * routes/acceso.routes.js  ->  /api/v1/auth/accesos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Acceso: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/auth/accesos', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/acceso.controller');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');

const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/', autenticar, exigirPermiso(P.ACCESOS_VER), c.listar);

module.exports = router;
