/**
 * routes/venta.routes.js  ->  /api/v1/ventas, /api/v1/indicadores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Venta: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/venta.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/ventas', autenticar, exigirPermiso(P.VENTAS_VER), c.listar);
router.post('/ventas', autenticar, exigirPermiso(P.VENTAS_CREAR), exigirCuerpo, c.crear);
router.post('/ventas/comprobantes', autenticar, exigirPermiso(P.VENTAS_VER), exigirCuerpo, c.comprobantes);
router.get('/ventas/:id', autenticar, id, exigirPermiso(P.VENTAS_VER), c.obtener);
router.patch('/ventas/:id/estado', autenticar, id, exigirPermiso(P.VENTAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/ventas/:id/comprobante', autenticar, id, exigirPermiso(P.VENTAS_VER), c.comprobante);
router.post('/ventas/:id/comprobante/envio', autenticar, id, exigirPermiso(P.VENTAS_VER), c.enviarComprobante);
router.get('/indicadores/ventas-mensuales', autenticar, exigirPermiso(P.INDICADORES_VER), c.ventasMensuales); // 020 HU-143
router.get('/reportes/ventas', autenticar, exigirPermiso(P.VENTAS_REPORTE), c.reporte); // 017 HU-125

module.exports = router;
