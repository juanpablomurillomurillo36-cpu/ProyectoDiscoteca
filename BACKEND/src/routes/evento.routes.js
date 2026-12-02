/**
 * routes/evento.routes.js  ->  /api/v1/clientes, /api/v1/eventos, /api/v1/cartelera, /api/v1/indicadores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Evento: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/evento.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/clientes/me/eventos', autenticar, exigirPermiso(P.EVENTOS_PROPIOS), c.misEventos);
router.post('/clientes/me/eventos', autenticar, exigirPermiso(P.EVENTOS_PROPIOS), exigirCuerpo, c.solicitarFiesta);
router.get('/clientes/me/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), c.miEvento);
router.put('/clientes/me/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), exigirCuerpo, c.modificarFiesta);
router.patch('/clientes/me/eventos/:id/cancelacion', autenticar, id, exigirPermiso(P.EVENTOS_PROPIOS), c.cancelarFiesta);
router.get('/eventos', autenticar, exigirPermiso(P.EVENTOS_VER), c.listar);
router.post('/eventos', autenticar, exigirPermiso(P.EVENTOS_CREAR), exigirCuerpo, c.crear);
router.get('/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_VER), c.obtener);
router.put('/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/eventos/:id/estado', autenticar, id, exigirPermiso(P.EVENTOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.delete('/eventos/:id', autenticar, id, exigirPermiso(P.EVENTOS_CAMBIAR_ESTADO), c.cancelar);
router.get('/eventos/:id/asistentes', autenticar, id, exigirPermiso(P.EVENTOS_VER), c.asistentes);
router.get('/cartelera', c.cartelera);
router.get('/indicadores/tematicos-vs-privadas', autenticar, exigirPermiso(P.INDICADORES_VER), c.tematicosVsPrivadas); // 020 HU-145
router.get('/reportes/eventos', autenticar, exigirPermiso(P.EVENTOS_REPORTE), c.reporte); // 014 HU-93

module.exports = router;
