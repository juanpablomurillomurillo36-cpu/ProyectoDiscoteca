/**
 * routes/evento.routes.js  ->  /api/v1/clientes, /api/v1/eventos, /api/v1/cartelera, /api/v1/indicadores/tematicos-vs-privadas, /api/v1/reportes/eventos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Evento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/eventos', '/api/v1/cartelera', '/api/v1/indicadores/tematicos-vs-privadas', '/api/v1/reportes/eventos'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/evento.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const eventos = express.Router();
const cartelera = express.Router();
const indicadores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

clientes.get('/me/eventos', autenticar, exigirPermiso(P.EVENTOS_PROPIOS), c.misEventos);
clientes.post('/me/eventos', autenticar, exigirPermiso(P.EVENTOS_PROPIOS), exigirCuerpo, c.solicitarFiesta);
clientes.get('/me/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), c.miEvento);
clientes.put('/me/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), exigirCuerpo, c.modificarFiesta);
clientes.patch('/me/eventos/:id/cancelacion', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), c.cancelarFiesta);
eventos.get('/', autenticar, exigirPermiso(P.EVENTOS_VER), c.listar);
eventos.post('/', autenticar, exigirPermiso(P.EVENTOS_CREAR), exigirCuerpo, c.crear);
eventos.get('/:id', autenticar, id, exigirPermiso(P.EVENTOS_VER), c.obtener);
eventos.put('/:id', autenticar, id, exigirPermiso(P.EVENTOS_EDITAR), exigirCuerpo, c.actualizar);
eventos.patch('/:id/estado', autenticar, id, exigirPermiso(P.EVENTOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
eventos.delete('/:id', autenticar, id, exigirPermiso(P.EVENTOS_CAMBIAR_ESTADO), c.cancelar);
eventos.get('/:id/asistentes', autenticar, id, exigirPermiso(P.EVENTOS_VER), c.asistentes);
cartelera.get('/', c.cartelera);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.tematicosVsPrivadas); // 020 HU-145
reportes.get('/', autenticar, exigirPermiso(P.EVENTOS_REPORTE), c.reporte); // 014 HU-93

module.exports = { clientes, eventos, cartelera, indicadores, reportes };
