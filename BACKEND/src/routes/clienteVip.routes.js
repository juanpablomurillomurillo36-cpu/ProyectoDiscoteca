/**
 * routes/clienteVip.routes.js  ->  /api/v1/clientes-vip, /api/v1/reportes/clientes-vip
 * ---------------------------------------------------------------------
 * Rutas de la entidad ClienteVip: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes-vip', '/api/v1/reportes/clientes-vip'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/clienteVip.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientesVip = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

clientesVip.get('/', autenticar, exigirPermiso(P.CLIENTES_VIP_VER), c.listar);
clientesVip.post('/', autenticar, exigirPermiso(P.CLIENTES_VIP_CREAR), exigirCuerpo, c.crear);
clientesVip.get('/:id', autenticar, id, exigirPermiso(P.CLIENTES_VIP_VER), c.obtener);
clientesVip.put('/:id', autenticar, id, exigirPermiso(P.CLIENTES_VIP_EDITAR), exigirCuerpo, c.actualizar);
clientesVip.patch('/:id/estado', autenticar, id, exigirPermiso(P.CLIENTES_VIP_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reportes.get('/', autenticar, exigirPermiso(P.CLIENTES_VIP_REPORTE), c.reporte); // 008 HU-53

module.exports = { clientesVip, reportes };
