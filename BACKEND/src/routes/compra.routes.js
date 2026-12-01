/**
 * routes/compra.routes.js  ->  /api/v1/compras, /api/v1/reportes/compras
 * ---------------------------------------------------------------------
 * Rutas de la entidad Compra: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/compras', '/api/v1/reportes/compras'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/compra.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const compras = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

compras.get('/', autenticar, exigirPermiso(P.COMPRAS_VER), c.listar);
compras.post('/', autenticar, exigirPermiso(P.COMPRAS_CREAR), exigirCuerpo, c.crear);
compras.get('/:id', autenticar, id, exigirPermiso(P.COMPRAS_VER), c.obtener);
compras.put('/:id', autenticar, id, exigirPermiso(P.COMPRAS_EDITAR), exigirCuerpo, c.actualizar);
compras.patch('/:id/estado', autenticar, id, exigirPermiso(P.COMPRAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reportes.get('/', autenticar, exigirPermiso(P.COMPRAS_REPORTE), c.reporte); // 006 HU-37

module.exports = { compras, reportes };
