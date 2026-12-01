/**
 * routes/detalleVenta.routes.js  ->  /api/v1/ventas
 * ---------------------------------------------------------------------
 * Rutas de la entidad DetalleVenta: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/detalleVenta.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/ventas/:id/detalles', autenticar, id, exigirPermiso(P.VENTAS_VER), c.listar); // solo lectura

module.exports = router;
