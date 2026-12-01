/**
 * routes/ingreso.routes.js  ->  /api/v1/ingresos, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Ingreso: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/ingreso.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/ingresos', autenticar, exigirPermiso(P.INGRESOS_VER), c.listar);
router.post('/ingresos', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registrarEntrada);
router.get('/ingresos/ocupacion', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), c.ocupacion);
router.post('/ingresos/salidas', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registrarSalida);
router.post('/ingresos/registro-rapido', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), exigirCuerpo, c.registroRapido);
router.get('/reportes/ingresos', autenticar, exigirPermiso(P.INGRESOS_REPORTE), c.reporte); // 009 HU-60

module.exports = router;
