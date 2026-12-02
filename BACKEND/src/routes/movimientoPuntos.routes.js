/**
 * routes/movimientoPuntos.routes.js  ->  /api/v1/clientes, /api/v1/puntos, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad MovimientoPuntos: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/movimientoPuntos.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const idCliente = validarIdNumerico('idCliente');

router.get('/clientes/me/puntos', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.misPuntos);
router.get('/puntos/clientes', autenticar, exigirPermiso(P.PUNTOS_CONSULTAR), c.buscarClientes);
router.get('/puntos/clientes/:idCliente', autenticar, idCliente, exigirPermiso(P.PUNTOS_CONSULTAR), c.saldo);
router.get('/puntos/clientes/:idCliente/movimientos', autenticar, idCliente, exigirPermiso(P.PUNTOS_CONSULTAR), c.movimientos);
router.post('/puntos/canjes', autenticar, exigirPermiso(P.PUNTOS_CANJEAR), exigirCuerpo, c.canjear);
router.get('/reportes/puntos', autenticar, exigirPermiso(P.PUNTOS_REPORTE), c.reporte); // 019 HU-138

module.exports = router;
