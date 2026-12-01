/**
 * routes/suscripcionCliente.routes.js  ->  /api/v1/clientes, /api/v1/suscripciones
 * ---------------------------------------------------------------------
 * Rutas de la entidad SuscripcionCliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/suscripcionCliente.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/clientes/me/suscripciones', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.misSuscripciones);
router.put('/clientes/me/suscripciones', autenticar, exigirPermiso(P.CLIENTES_PERFIL), exigirCuerpo, c.actualizarMisSuscripciones);
router.post('/suscripciones/baja', c.bajaPorToken);

module.exports = router;
