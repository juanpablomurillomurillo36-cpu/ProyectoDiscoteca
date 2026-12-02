/**
 * routes/ingreso.routes.js  ->  /api/v1/ingresos, /api/v1/reportes/ingresos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Ingreso: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/ingresos', '/api/v1/reportes/ingresos'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/ingreso.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const ingresos = express.Router();
const reportes = express.Router();

ingresos.get('/', autenticar, exigirPermiso(P.INGRESOS_VER), c.listar);
ingresos.post('/', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registrarEntrada);
ingresos.get('/ocupacion', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), c.ocupacion);
ingresos.post('/salidas', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registrarSalida);
ingresos.post('/registro-rapido', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registroRapido);
reportes.get('/', autenticar, exigirPermiso(P.INGRESOS_REPORTE), c.reporte); // 009 HU-60

module.exports = { ingresos, reportes };
