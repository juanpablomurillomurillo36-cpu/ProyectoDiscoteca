/**
 * routes/bitacora.routes.js  ->  /api/v1/usuarios
 * ---------------------------------------------------------------------
 * Rutas de la entidad Bitacora: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/bitacora.controller');
const { validarIdNumerico } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');

const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/usuarios/:id/historial', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_VER), c.historialUsuario);

module.exports = router;
