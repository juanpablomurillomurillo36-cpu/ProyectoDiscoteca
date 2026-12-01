/**
 * routes/configAlertasStock.routes.js  ->  /api/v1/configuracion/alertas-stock
 * ---------------------------------------------------------------------
 * Rutas de la entidad ConfigAlertasStock: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/configuracion/alertas-stock', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/configAlertasStock.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();

router.get('/', autenticar, exigirPermiso(P.ALERTAS_STOCK_CONFIGURAR), c.obtener);
router.put('/', autenticar, exigirPermiso(P.ALERTAS_STOCK_CONFIGURAR), exigirCuerpo, c.actualizar);
router.post('/enviar-resumen', autenticar, exigirPermiso(P.ALERTAS_STOCK_CONFIGURAR), c.enviarResumen);

module.exports = router;
