/**
 * routes/espacio.routes.js  ->  /api/v1/espacios
 * ---------------------------------------------------------------------
 * Rutas de la entidad Espacio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/espacio.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/espacios/disponibles', autenticar, (req, res, next) => req.usuario.tienePermiso(P.ESPACIOS_VER) || req.usuario.tienePermiso(P.RESERVAS_PROPIAS) ? c.disponibles(req, res, next) : exigirPermiso(P.ESPACIOS_VER)(req, res, next), (req, res, next) => req.usuario.tienePermiso(P.ESPACIOS_VER) || req.usuario.tienePermiso(P.RESERVAS_PROPIAS) ? c.disponibles(req, res, next) : exigirPermiso(P.ESPACIOS_VER)(req, res, next));
router.get('/espacios', autenticar, exigirPermiso(P.ESPACIOS_VER), c.listar);
router.post('/espacios', autenticar, exigirPermiso(P.ESPACIOS_GESTIONAR), exigirCuerpo, c.crear);
router.get('/espacios/:id', autenticar, id, exigirPermiso(P.ESPACIOS_VER), c.obtener);
router.put('/espacios/:id', autenticar, id, exigirPermiso(P.ESPACIOS_GESTIONAR), exigirCuerpo, c.actualizar);
router.patch('/espacios/:id/estado', autenticar, id, exigirPermiso(P.ESPACIOS_GESTIONAR), exigirCuerpo, c.cambiarEstado);

module.exports = router;
