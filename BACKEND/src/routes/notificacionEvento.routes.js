/**
 * routes/notificacionEvento.routes.js  ->  /api/v1/agenda-eventos
 * ---------------------------------------------------------------------
 * Rutas de la entidad NotificacionEvento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/agenda-eventos', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/notificacionEvento.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/:id/notificaciones', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_VER), c.listar);

module.exports = router;
