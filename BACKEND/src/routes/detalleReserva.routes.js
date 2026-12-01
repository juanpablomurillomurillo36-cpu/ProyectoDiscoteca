/**
 * routes/detalleReserva.routes.js  ->  /api/v1/reservas
 * ---------------------------------------------------------------------
 * Rutas de la entidad DetalleReserva: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/detalleReserva.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/reservas/:id/detalles', autenticar, id, exigirPermiso(P.RESERVAS_VER), c.listar); // solo lectura

module.exports = router;
