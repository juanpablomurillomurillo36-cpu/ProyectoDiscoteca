/**
 * routes/venta.routes.js  ->  /api/v1/ventas, /api/v1/indicadores/ventas-mensuales, /api/v1/reportes/ventas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Venta: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/ventas', '/api/v1/indicadores/ventas-mensuales', '/api/v1/reportes/ventas'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/venta.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const ventas = express.Router();
const indicadores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

ventas.get('/', autenticar, exigirPermiso(P.VENTAS_VER), c.listar);
ventas.post('/', autenticar, exigirPermiso(P.VENTAS_CREAR), exigirCuerpo, c.crear);
ventas.post('/comprobantes', autenticar, exigirPermiso(P.VENTAS_VER), exigirCuerpo, c.comprobantes);
ventas.get('/:id', autenticar, id, exigirPermiso(P.VENTAS_VER), c.obtener);
ventas.patch('/:id/estado', autenticar, id, exigirPermiso(P.VENTAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
ventas.get('/:id/comprobante', autenticar, id, exigirPermiso(P.VENTAS_VER), c.comprobante);
ventas.post('/:id/comprobante/envio', autenticar, id, exigirPermiso(P.VENTAS_VER), c.enviarComprobante);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.ventasMensuales); // 020 HU-143
reportes.get('/', autenticar, exigirPermiso(P.VENTAS_REPORTE), c.reporte); // 017 HU-125

module.exports = { ventas, indicadores, reportes };
