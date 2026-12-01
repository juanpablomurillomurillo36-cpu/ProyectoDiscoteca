/**
 * routes/usuario.routes.js  ->  /api/v1/usuarios, /api/v1/auth, /api/v1/reportes/usuarios
 * ---------------------------------------------------------------------
 * Rutas de la entidad Usuario: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/usuarios', '/api/v1/auth', '/api/v1/reportes/usuarios'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/usuario.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const usuarios = express.Router();
const auth = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

usuarios.get('/', autenticar, exigirPermiso(P.USUARIOS_VER), c.listar);
usuarios.post('/', autenticar, exigirPermiso(P.USUARIOS_CREAR), exigirCuerpo, c.crear);
usuarios.patch('/estado', autenticar, exigirPermiso(P.USUARIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstadoMasivo);
usuarios.get('/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_VER), c.obtener);
usuarios.put('/:id', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_EDITAR), exigirCuerpo, c.actualizar);
usuarios.patch('/:id/estado', autenticar, validarIdNumerico('id'), exigirPermiso(P.USUARIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
auth.post('/login', exigirCuerpo, c.iniciarSesion);
auth.get('/sesion', autenticar, c.sesion);
reportes.get('/', autenticar, exigirPermiso(P.USUARIOS_REPORTE), c.reporte); // 002 HU-14

module.exports = { usuarios, auth, reportes };
