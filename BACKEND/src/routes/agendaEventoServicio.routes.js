/**
 * routes/agendaEventoServicio.routes.js  ->  /api/v1/agenda-eventos
 * ---------------------------------------------------------------------
 * Rutas de la entidad AgendaEventoServicio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/agendaEventoServicio.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/agenda-eventos/:id/servicios', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_VER), c.listar); // solo lectura

module.exports = router;
