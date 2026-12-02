/**
 * routes/tematica.routes.js  ->  /api/v1/tematicas, /api/v1/indicadores/top-tematicas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Tematica: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/tematicas', '/api/v1/indicadores/top-tematicas'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/tematica.controller');
const { exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const tematicas = express.Router();
const indicadores = express.Router();

tematicas.get('/', autenticar, exigirPermiso(P.FICHAS_VER), c.listar);
tematicas.post('/', autenticar, exigirPermiso(P.FICHAS_CREAR), exigirCuerpo, c.crear);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.topTematicas); // 020 HU-144

module.exports = { tematicas, indicadores };
