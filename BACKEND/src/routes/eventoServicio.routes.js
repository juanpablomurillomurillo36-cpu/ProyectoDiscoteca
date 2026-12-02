/**
 * routes/eventoServicio.routes.js  ->  /api/v1/clientes
 * ---------------------------------------------------------------------
 * Rutas de la entidad EventoServicio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/clientes', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/eventoServicio.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.put('/me/eventos/:id/servicios', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), exigirCuerpo, c.serviciosFiesta);

module.exports = router;
