/**
 * routes/rolPermiso.routes.js  ->  /api/v1/roles
 * ---------------------------------------------------------------------
 * Rutas de la entidad RolPermiso: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/rolPermiso.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');

const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/roles/:id/permisos', autenticar, validarIdNumerico('id'), exigirPermiso(P.ROLES_VER), c.matrizPermisos);
router.put('/roles/:id/permisos', autenticar, validarIdNumerico('id'), exigirPermiso(P.ROLES_ASIGNAR_PERMISOS), exigirCuerpo, c.asignarPermisos);

module.exports = router;
