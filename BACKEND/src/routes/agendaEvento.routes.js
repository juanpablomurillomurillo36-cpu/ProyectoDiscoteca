/**
 * routes/agendaEvento.routes.js  ->  /api/v1/agenda-eventos, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad AgendaEvento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/agendaEvento.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/agenda-eventos', autenticar, exigirPermiso(P.AGENDA_EVENTOS_VER), c.listar);
router.post('/agenda-eventos', autenticar, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.programar);
router.get('/agenda-eventos/:id', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_VER), c.obtener);
router.put('/agenda-eventos/:id', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.actualizar);
router.patch('/agenda-eventos/:id/estado', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.cambiarEstado);
router.put('/agenda-eventos/:id/asignaciones', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_ASIGNAR), exigirCuerpo, c.asignar);
router.get('/reportes/agenda-eventos', autenticar, exigirPermiso(P.AGENDA_EVENTOS_REPORTE), c.reporte); // 015 HU-104

module.exports = router;
