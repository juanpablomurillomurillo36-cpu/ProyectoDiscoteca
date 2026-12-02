/**
 * routes/listaDestinatarios.routes.js  ->  /api/v1/listas
 * ---------------------------------------------------------------------
 * Rutas de la entidad ListaDestinatarios: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/listaDestinatarios.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso, exigirAlgunPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');
const gestionarListas = exigirPermiso(P.NOTIFICACIONES_LISTAS);

router.get('/listas', autenticar, exigirAlgunPermiso(P.NOTIFICACIONES_LISTAS, P.NOTIFICACIONES_CAMPANAS, P.NOTIFICACIONES_EVENTOS), c.listar);
router.post('/listas', autenticar, gestionarListas, exigirCuerpo, c.crear);
router.get('/listas/:id', autenticar, id, gestionarListas, c.obtener);
router.put('/listas/:id', autenticar, id, gestionarListas, exigirCuerpo, c.actualizar);
router.delete('/listas/:id', autenticar, id, gestionarListas, c.eliminar);

module.exports = router;
