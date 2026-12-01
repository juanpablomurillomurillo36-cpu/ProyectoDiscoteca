/**
 * routes/adjuntoEvento.routes.js  ->  /api/v1/eventos
 * ---------------------------------------------------------------------
 * Rutas de la entidad AdjuntoEvento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/adjuntoEvento.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/eventos/:id/adjuntos', autenticar, id, exigirPermiso(P.EVENTOS_CREAR), exigirCuerpo, c.agregar);

module.exports = router;
