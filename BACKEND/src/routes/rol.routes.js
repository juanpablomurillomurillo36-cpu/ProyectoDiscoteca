/**
 * routes/rol.routes.js  ->  /api/v1/roles
 * ---------------------------------------------------------------------
 * Rutas de la entidad Rol: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/rol.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');

const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/roles', autenticar, exigirPermiso(P.ROLES_VER), c.listar);
router.post('/roles', autenticar, exigirPermiso(P.ROLES_CREAR), exigirCuerpo, c.crear);
router.get('/roles/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.ROLES_VER), c.obtener);
router.put('/roles/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.ROLES_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/roles/:id/estado', autenticar, validarIdNumerico('id'), exigirPermiso(P.ROLES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);

module.exports = router;
