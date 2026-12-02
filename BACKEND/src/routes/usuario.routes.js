/**
 * routes/usuario.routes.js  ->  /api/v1/usuarios, /api/v1/auth, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Usuario: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/usuario.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/usuarios', autenticar, exigirPermiso(P.USUARIOS_VER), c.listar);
router.post('/usuarios', autenticar, exigirPermiso(P.USUARIOS_CREAR), exigirCuerpo, c.crear);
router.patch('/usuarios/estado', autenticar, exigirPermiso(P.USUARIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstadoMasivo);
router.get('/usuarios/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_VER), c.obtener);
router.put('/usuarios/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/usuarios/:id/estado', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.post('/auth/login', exigirCuerpo, c.iniciarSesion);
router.get('/auth/sesion', autenticar, c.sesion);
router.get('/reportes/usuarios', autenticar, exigirPermiso(P.USUARIOS_REPORTE), c.reporte); // 002 HU-14

module.exports = router;
