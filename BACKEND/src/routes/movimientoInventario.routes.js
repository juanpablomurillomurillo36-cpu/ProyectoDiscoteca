/**
 * routes/movimientoInventario.routes.js  ->  /api/v1/productos
 * ---------------------------------------------------------------------
 * Rutas de la entidad MovimientoInventario: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/productos', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/movimientoInventario.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/:id/movimientos', autenticar, id, exigirPermiso(P.PRODUCTOS_VER), c.kardex);

module.exports = router;
