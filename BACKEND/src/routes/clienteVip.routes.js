/**
 * routes/clienteVip.routes.js  ->  /api/v1/clientes-vip, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad ClienteVip: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/clienteVip.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/clientes-vip', autenticar, exigirPermiso(P.CLIENTES_VIP_VER), c.listar);
router.post('/clientes-vip', autenticar, exigirPermiso(P.CLIENTES_VIP_CREAR), exigirCuerpo, c.crear);
router.get('/clientes-vip/:id', autenticar, id, exigirPermiso(P.CLIENTES_VIP_VER), c.obtener);
router.put('/clientes-vip/:id', autenticar, id, exigirPermiso(P.CLIENTES_VIP_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/clientes-vip/:id/estado', autenticar, id, exigirPermiso(P.CLIENTES_VIP_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/reportes/clientes-vip', autenticar, exigirPermiso(P.CLIENTES_VIP_REPORTE), c.reporte); // 008 HU-53

module.exports = router;
