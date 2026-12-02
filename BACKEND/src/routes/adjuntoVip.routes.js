/**
 * routes/adjuntoVip.routes.js  ->  /api/v1/clientes-vip
 * ---------------------------------------------------------------------
 * Rutas de la entidad AdjuntoVip: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/clientes-vip', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/adjuntoVip.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/:id/adjuntos', autenticar, id, exigirPermiso(P.CLIENTES_VIP_CREAR), exigirCuerpo, c.agregar);

module.exports = router;
