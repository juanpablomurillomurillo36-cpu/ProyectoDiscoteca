/**
 * routes/permiso.routes.js  ->  /api/v1/permisos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Permiso: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const MENSAJES = require('../utils/mensajes');
const c = require('../controllers/permiso.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso, exigirRol } = require('../middleware/autenticacion');

const { PERMISOS: P, ROLES_SISTEMA } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/permisos', autenticar, exigirPermiso(P.PERMISOS_VER), c.listar);
router.post('/permisos', autenticar, exigirPermiso(P.PERMISOS_CREAR), exigirCuerpo, c.crear);
router.get('/permisos/modulos', autenticar, exigirPermiso(P.PERMISOS_VER), c.modulos);
router.get('/permisos/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.PERMISOS_VER), c.obtener);
router.patch('/permisos/:id/estado', autenticar, validarIdNumerico('id'), exigirPermiso(P.PERMISOS_CAMBIAR_ESTADO), exigirRol(ROLES_SISTEMA.ADMINISTRADOR, MENSAJES.PERMISO.SOLO_ADMINISTRADOR), exigirCuerpo, c.cambiarEstado);

module.exports = router;
