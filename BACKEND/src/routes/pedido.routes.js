/**
 * routes/pedido.routes.js  ->  /api/v1/clientes, /api/v1/pedidos, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Pedido: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/pedido.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/clientes/me/pedidos', autenticar, exigirPermiso(P.PEDIDOS_PROPIOS), c.misPedidos);
router.post('/clientes/me/pedidos', autenticar, exigirPermiso(P.PEDIDOS_PROPIOS), exigirCuerpo, c.prePedido);
router.get('/clientes/me/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_PROPIOS), c.miPedido);
router.put('/clientes/me/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_PROPIOS), exigirCuerpo, c.modificarMiPedido);
router.get('/pedidos', autenticar, exigirPermiso(P.PEDIDOS_VER), c.listar);
router.post('/pedidos', autenticar, exigirPermiso(P.PEDIDOS_CREAR), exigirCuerpo, c.crear);
router.get('/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_VER), c.obtener);
router.put('/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/pedidos/:id/estado', autenticar, id, exigirPermiso(P.PEDIDOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.patch('/pedidos/:id/cliente', autenticar, id, exigirPermiso(P.PEDIDOS_EDITAR), exigirCuerpo, c.asociarCliente);
router.post('/pedidos/:id/cobro', autenticar, id, exigirPermiso(P.VENTAS_CREAR), exigirCuerpo, c.cobrar); // 017 HU-121
router.get('/reportes/pedidos', autenticar, exigirPermiso(P.PEDIDOS_REPORTE), c.reporte); // 016 HU-116

module.exports = router;
