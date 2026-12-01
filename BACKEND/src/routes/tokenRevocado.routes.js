/**
 * routes/tokenRevocado.routes.js  ->  /api/v1/auth
 * ---------------------------------------------------------------------
 * Rutas de la entidad TokenRevocado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/tokenRevocado.controller');
const { autenticar } = require('../middleware/autenticacion');

const router = express.Router();

router.post('/auth/logout', autenticar, c.cerrarSesion);

module.exports = router;
