/**
 * routes/proveedor.routes.js  ->  /api/v1/proveedores, /api/v1/reportes/proveedores
 * ---------------------------------------------------------------------
 * Rutas de la entidad Proveedor: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/proveedores', '/api/v1/reportes/proveedores'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/proveedor.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const proveedores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

proveedores.get('/', autenticar, exigirPermiso(P.PROVEEDORES_VER), c.listar);
proveedores.post('/', autenticar, exigirPermiso(P.PROVEEDORES_CREAR), exigirCuerpo, c.crear);
proveedores.get('/:id', autenticar, id, exigirPermiso(P.PROVEEDORES_VER), c.obtener);
proveedores.put('/:id', autenticar, id, exigirPermiso(P.PROVEEDORES_EDITAR), exigirCuerpo, c.actualizar);
proveedores.patch('/:id/estado', autenticar, id, exigirPermiso(P.PROVEEDORES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reportes.get('/', autenticar, exigirPermiso(P.PROVEEDORES_REPORTE), c.reporte); // 004 HU-24

module.exports = { proveedores, reportes };
