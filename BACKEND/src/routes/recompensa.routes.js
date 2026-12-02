/**
 * routes/recompensa.routes.js  ->  /api/v1/puntos
 * ---------------------------------------------------------------------
 * Rutas de la entidad Recompensa: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/recompensa.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso, exigirAlgunPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');
const verRecompensas = exigirAlgunPermiso(P.PUNTOS_RECOMPENSAS, P.PUNTOS_CANJEAR);

router.get('/puntos/recompensas', autenticar, verRecompensas, c.listar);
router.get('/puntos/recompensas/:id', autenticar, id, verRecompensas, c.obtener);
router.post('/puntos/recompensas', autenticar, exigirPermiso(P.PUNTOS_RECOMPENSAS), exigirCuerpo, c.crear);
router.put('/puntos/recompensas/:id', autenticar, id, exigirPermiso(P.PUNTOS_RECOMPENSAS), exigirCuerpo, c.actualizar);

module.exports = router;
