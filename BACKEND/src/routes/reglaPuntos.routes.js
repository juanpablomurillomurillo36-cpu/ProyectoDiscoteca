/**
 * routes/reglaPuntos.routes.js  ->  /api/v1/puntos
 * ---------------------------------------------------------------------
 * Rutas de la entidad ReglaPuntos: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/reglaPuntos.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/puntos/reglas', autenticar, exigirPermiso(P.PUNTOS_REGLAS), c.listar);
router.post('/puntos/reglas', autenticar, exigirPermiso(P.PUNTOS_REGLAS), exigirCuerpo, c.crear);
router.put('/puntos/reglas/:id', autenticar, id, exigirPermiso(P.PUNTOS_REGLAS), exigirCuerpo, c.actualizar);

module.exports = router;
