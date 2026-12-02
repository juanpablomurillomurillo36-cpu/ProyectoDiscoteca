/**
 * routes/compra.routes.js  ->  /api/v1/compras, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Compra: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/compra.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/compras', autenticar, exigirPermiso(P.COMPRAS_VER), c.listar);
router.post('/compras', autenticar, exigirPermiso(P.COMPRAS_CREAR), exigirCuerpo, c.crear);
router.get('/compras/:id', autenticar, id, exigirPermiso(P.COMPRAS_VER), c.obtener);
router.put('/compras/:id', autenticar, id, exigirPermiso(P.COMPRAS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/compras/:id/estado', autenticar, id, exigirPermiso(P.COMPRAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/reportes/compras', autenticar, exigirPermiso(P.COMPRAS_REPORTE), c.reporte); // 006 HU-37

module.exports = router;
