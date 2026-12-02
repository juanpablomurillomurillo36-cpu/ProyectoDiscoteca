/**
 * routes/nivelVip.routes.js  ->  /api/v1/niveles-vip
 * ---------------------------------------------------------------------
 * Rutas de la entidad NivelVip: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/nivelVip.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/niveles-vip', autenticar, exigirPermiso(P.CLIENTES_VIP_VER), c.listar);
router.post('/niveles-vip', autenticar, exigirPermiso(P.NIVELES_VIP_GESTIONAR), exigirCuerpo, c.crear);
router.get('/niveles-vip/:id', autenticar, id, exigirPermiso(P.CLIENTES_VIP_VER), c.obtener);
router.put('/niveles-vip/:id', autenticar, id, exigirPermiso(P.NIVELES_VIP_GESTIONAR), exigirCuerpo, c.actualizar);
router.patch('/niveles-vip/:id/estado', autenticar, id, exigirPermiso(P.NIVELES_VIP_GESTIONAR), exigirCuerpo, c.cambiarEstado);

module.exports = router;
