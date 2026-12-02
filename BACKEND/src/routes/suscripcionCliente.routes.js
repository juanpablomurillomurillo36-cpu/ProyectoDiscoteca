/**
 * routes/suscripcionCliente.routes.js  ->  /api/v1/clientes, /api/v1/suscripciones
 * ---------------------------------------------------------------------
 * Rutas de la entidad SuscripcionCliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/suscripciones'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/suscripcionCliente.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const suscripciones = express.Router();

clientes.get('/me/suscripciones', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.misSuscripciones);
clientes.put('/me/suscripciones', autenticar, exigirPermiso(P.CLIENTES_PERFIL), exigirCuerpo, c.actualizarMisSuscripciones);
suscripciones.post('/baja', c.bajaPorToken);

module.exports = { clientes, suscripciones };
