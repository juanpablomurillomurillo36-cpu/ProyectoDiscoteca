/**
 * routes/fichaTecnica.routes.js  ->  /api/v1/fichas-tecnicas, /api/v1/reportes/fichas-tecnicas
 * ---------------------------------------------------------------------
 * Rutas de la entidad FichaTecnica: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/fichas-tecnicas', '/api/v1/reportes/fichas-tecnicas'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/fichaTecnica.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const fichasTecnicas = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

fichasTecnicas.get('/', autenticar, exigirPermiso(P.FICHAS_VER), c.listar);
fichasTecnicas.post('/', autenticar, exigirPermiso(P.FICHAS_CREAR), exigirCuerpo, c.crear);
fichasTecnicas.get('/:id', autenticar, id, exigirPermiso(P.FICHAS_VER), c.obtener);
fichasTecnicas.put('/:id', autenticar, id, exigirPermiso(P.FICHAS_EDITAR), exigirCuerpo, c.actualizar);
fichasTecnicas.patch('/:id/estado', autenticar, id, exigirPermiso(P.FICHAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
fichasTecnicas.delete('/:id', autenticar, id, exigirPermiso(P.FICHAS_CAMBIAR_ESTADO), c.cancelar);
reportes.get('/', autenticar, exigirPermiso(P.FICHAS_REPORTE), c.reporte); // 014 HU-98

module.exports = { fichasTecnicas, reportes };
