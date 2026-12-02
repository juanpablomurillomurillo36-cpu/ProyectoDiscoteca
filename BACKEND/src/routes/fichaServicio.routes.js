/**
 * routes/fichaServicio.routes.js  ->  /api/v1/fichas-tecnicas
 * ---------------------------------------------------------------------
 * Rutas de la entidad FichaServicio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/fichas-tecnicas', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/fichaServicio.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.patch('/:id/servicios/:idServicio', autenticar, id, validarIdNumerico('idServicio'), exigirPermiso(P.FICHAS_EDITAR), exigirCuerpo, c.registrar);

module.exports = router;
