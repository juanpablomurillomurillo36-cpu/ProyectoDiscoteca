/**
 * routes/pedido.routes.js  ->  /api/v1/clientes, /api/v1/pedidos, /api/v1/reportes/pedidos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Pedido: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/pedidos', '/api/v1/reportes/pedidos'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/pedido.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const pedidos = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

clientes.get('/me/pedidos', autenticar, exigirPermiso(P.PEDIDOS_PROPIOS), c.misPedidos);
clientes.post('/me/pedidos', autenticar, exigirPermiso(P.PEDIDOS_PROPIOS), exigirCuerpo, c.prePedido);
clientes.get('/me/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_PROPIOS), c.miPedido);
clientes.put('/me/pedidos/:id', autenticar, id, exigirPermiso(P.PEDIDOS_PROPIOS), exigirCuerpo, c.modificarMiPedido);
pedidos.get('/', autenticar, exigirPermiso(P.PEDIDOS_VER), c.listar);
pedidos.post('/', autenticar, exigirPermiso(P.PEDIDOS_CREAR), exigirCuerpo, c.crear);
pedidos.get('/:id', autenticar, id, exigirPermiso(P.PEDIDOS_VER), c.obtener);
pedidos.put('/:id', autenticar, id, exigirPermiso(P.PEDIDOS_EDITAR), exigirCuerpo, c.actualizar);
pedidos.patch('/:id/estado', autenticar, id, exigirPermiso(P.PEDIDOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
pedidos.patch('/:id/cliente', autenticar, id, exigirPermiso(P.PEDIDOS_EDITAR), exigirCuerpo, c.asociarCliente);
pedidos.post('/:id/cobro', autenticar, id, exigirPermiso(P.VENTAS_CREAR), exigirCuerpo, c.cobrar); // 017 HU-121
reportes.get('/', autenticar, exigirPermiso(P.PEDIDOS_REPORTE), c.reporte); // 016 HU-116

module.exports = { clientes, pedidos, reportes };
