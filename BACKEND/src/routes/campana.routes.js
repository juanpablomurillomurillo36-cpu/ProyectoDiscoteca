/**
 * routes/campana.routes.js  ->  /api/v1/campanas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Campana: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/campana.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirAlgunPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');
const verCampanas = exigirAlgunPermiso(P.NOTIFICACIONES_CAMPANAS, P.NOTIFICACIONES_EVENTOS);

router.get('/campanas', autenticar, verCampanas, c.listar);
router.post('/campanas', autenticar, verCampanas, exigirCuerpo, c.crear);
router.get('/campanas/:id', autenticar, id, verCampanas, c.obtener);
router.put('/campanas/:id', autenticar, id, verCampanas, exigirCuerpo, c.actualizar);
router.patch('/campanas/:id/estado', autenticar, id, verCampanas, exigirCuerpo, c.cambiarEstado);
router.post('/campanas/:id/envio', autenticar, id, verCampanas, c.enviarAhora);

module.exports = router;
