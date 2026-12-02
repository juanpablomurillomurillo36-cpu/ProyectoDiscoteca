/**
 * routes/detallePedido.routes.js  ->  /api/v1/pedidos
 * ---------------------------------------------------------------------
 * Rutas de la entidad DetallePedido: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/pedidos', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/detallePedido.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/:id/detalles', autenticar, id, exigirPermiso(P.PEDIDOS_VER), c.listar); // solo lectura

module.exports = router;
