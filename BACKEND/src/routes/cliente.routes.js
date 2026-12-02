/**
 * routes/cliente.routes.js  ->  /api/v1/auth, /api/v1/clientes, /api/v1/indicadores/top-clientes, /api/v1/reportes/clientes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Cliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/auth', '/api/v1/clientes', '/api/v1/indicadores/top-clientes', '/api/v1/reportes/clientes'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/cliente.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const auth = express.Router();
const clientes = express.Router();
const indicadores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

auth.post('/registro', exigirCuerpo, c.registrarEnLinea);
clientes.get('/me', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.miPerfil);
clientes.put('/me', autenticar, exigirPermiso(P.CLIENTES_PERFIL), exigirCuerpo, c.actualizarMiPerfil);
clientes.get('/me/qr', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.miQr);
clientes.get('/', autenticar, exigirPermiso(P.CLIENTES_VER), c.listar);
clientes.post('/', autenticar, exigirPermiso(P.CLIENTES_CREAR), exigirCuerpo, c.crear);
clientes.get('/:id', autenticar, id, exigirPermiso(P.CLIENTES_VER), c.obtener);
clientes.put('/:id', autenticar, id, exigirPermiso(P.CLIENTES_EDITAR), exigirCuerpo, c.actualizar);
clientes.patch('/:id/estado', autenticar, id, exigirPermiso(P.CLIENTES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
clientes.delete('/:id', autenticar, id, exigirPermiso(P.CLIENTES_CAMBIAR_ESTADO), c.eliminar);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.topClientes); // 020 HU-140
reportes.get('/', autenticar, exigirPermiso(P.CLIENTES_REPORTE), c.reporte); // 007 HU-46

module.exports = { auth, clientes, indicadores, reportes };
