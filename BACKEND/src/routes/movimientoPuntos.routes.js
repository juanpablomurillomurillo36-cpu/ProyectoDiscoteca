/**
 * routes/movimientoPuntos.routes.js  ->  /api/v1/clientes, /api/v1/puntos, /api/v1/reportes/puntos
 * ---------------------------------------------------------------------
 * Rutas de la entidad MovimientoPuntos: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/puntos', '/api/v1/reportes/puntos'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/movimientoPuntos.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const puntos = express.Router();
const reportes = express.Router();
const idCliente = validarIdNumerico('idCliente');

clientes.get('/me/puntos', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.misPuntos);
puntos.get('/clientes', autenticar, exigirPermiso(P.PUNTOS_CONSULTAR), c.buscarClientes);
puntos.get('/clientes/:idCliente', autenticar, idCliente, exigirPermiso(P.PUNTOS_CONSULTAR), c.saldo);
puntos.get('/clientes/:idCliente/movimientos', autenticar, idCliente, exigirPermiso(P.PUNTOS_CONSULTAR), c.movimientos);
puntos.post('/canjes', autenticar, exigirPermiso(P.PUNTOS_CANJEAR), exigirCuerpo, c.canjear);
reportes.get('/', autenticar, exigirPermiso(P.PUNTOS_REPORTE), c.reporte); // 019 HU-138

module.exports = { clientes, puntos, reportes };
