/**
 * routes/recompensa.routes.js  ->  /api/v1/puntos/recompensas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Recompensa: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/puntos/recompensas', ...). Cada ruta declara su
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

router.get('/', autenticar, verRecompensas, c.listar);
router.get('/:id', autenticar, id, verRecompensas, c.obtener);
router.post('/', autenticar, exigirPermiso(P.PUNTOS_RECOMPENSAS), exigirCuerpo, c.crear);
router.put('/:id', autenticar, id, exigirPermiso(P.PUNTOS_RECOMPENSAS), exigirCuerpo, c.actualizar);

module.exports = router;
