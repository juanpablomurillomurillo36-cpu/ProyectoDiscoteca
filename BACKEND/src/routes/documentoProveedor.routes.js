/**
 * routes/documentoProveedor.routes.js  ->  /api/v1/proveedores
 * ---------------------------------------------------------------------
 * Rutas de la entidad DocumentoProveedor: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/proveedores', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/documentoProveedor.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');

const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/:id/documentos', autenticar, id, exigirPermiso(P.PROVEEDORES_CREAR), exigirCuerpo, c.agregar);

module.exports = router;
