/**
 * routes/codigoQR.routes.js  ->  /api/v1/clientes, /api/v1/qr
 * ---------------------------------------------------------------------
 * Rutas de la entidad CodigoQR: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/qr'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/codigoQR.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const qr = express.Router();
const id = validarIdNumerico('id');

clientes.post('/:id/qr', autenticar, id, exigirPermiso(P.QR_GESTIONAR), c.regenerar);
qr.get('/', autenticar, exigirPermiso(P.QR_GESTIONAR), c.listar);
qr.patch('/:id/estado', autenticar, id, exigirPermiso(P.QR_GESTIONAR), exigirCuerpo, c.cambiarEstado);
qr.get('/:token/cliente', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), c.consultarPorToken);

module.exports = { clientes, qr };
