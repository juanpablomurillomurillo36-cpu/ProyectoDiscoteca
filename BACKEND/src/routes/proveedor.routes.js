/**
 * routes/proveedor.routes.js  ->  /api/v1/proveedores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Proveedor: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/proveedor.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/proveedores', autenticar, exigirPermiso(P.PROVEEDORES_VER), c.listar);
router.post('/proveedores', autenticar, exigirPermiso(P.PROVEEDORES_CREAR), exigirCuerpo, c.crear);
router.get('/proveedores/:id', autenticar, id, exigirPermiso(P.PROVEEDORES_VER), c.obtener);
router.put('/proveedores/:id', autenticar, id, exigirPermiso(P.PROVEEDORES_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/proveedores/:id/estado', autenticar, id, exigirPermiso(P.PROVEEDORES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/reportes/proveedores', autenticar, exigirPermiso(P.PROVEEDORES_REPORTE), c.reporte); // 004 HU-24

module.exports = router;
