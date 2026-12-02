/**
 * routes/agendaEvento.routes.js  ->  /api/v1/agenda-eventos, /api/v1/reportes/agenda-eventos
 * ---------------------------------------------------------------------
 * Rutas de la entidad AgendaEvento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/agenda-eventos', '/api/v1/reportes/agenda-eventos'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/agendaEvento.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const agendaEventos = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

agendaEventos.get('/', autenticar, exigirPermiso(P.AGENDA_EVENTOS_VER), c.listar);
agendaEventos.post('/', autenticar, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.programar);
agendaEventos.get('/:id', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_VER), c.obtener);
agendaEventos.put('/:id', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.actualizar);
agendaEventos.patch('/:id/estado', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_PROGRAMAR), exigirCuerpo, c.cambiarEstado);
agendaEventos.put('/:id/asignaciones', autenticar, id, exigirPermiso(P.AGENDA_EVENTOS_ASIGNAR), exigirCuerpo, c.asignar);
reportes.get('/', autenticar, exigirPermiso(P.AGENDA_EVENTOS_REPORTE), c.reporte); // 015 HU-104

module.exports = { agendaEventos, reportes };
