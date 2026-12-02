/**
 * routes/codigoQR.routes.js  ->  /api/v1/clientes, /api/v1/qr
 * ---------------------------------------------------------------------
 * Rutas de la entidad CodigoQR: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/codigoQR.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/clientes/:id/qr', autenticar, id, exigirPermiso(P.QR_GESTIONAR), c.regenerar);
router.get('/qr', autenticar, exigirPermiso(P.QR_GESTIONAR), c.listar);
router.patch('/qr/:id/estado', autenticar, id, exigirPermiso(P.QR_GESTIONAR), exigirCuerpo, c.cambiarEstado);
router.get('/qr/:token/cliente', autenticar, exigirPermiso(P.INGRESOS_REGISTRAR), c.consultarPorToken);

module.exports = router;
