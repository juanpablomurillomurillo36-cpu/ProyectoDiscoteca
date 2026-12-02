/**
 * routes/tokenRecuperacion.routes.js  ->  /api/v1/auth
 * ---------------------------------------------------------------------
 * Rutas de la entidad TokenRecuperacion: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/tokenRecuperacion.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');

const router = express.Router();

router.post('/auth/recuperar', exigirCuerpo, c.recuperar);
router.post('/auth/restablecer', exigirCuerpo, c.restablecer);

module.exports = router;
