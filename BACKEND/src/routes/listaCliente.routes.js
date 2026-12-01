/**
 * routes/listaCliente.routes.js  ->  /api/v1/listas
 * ---------------------------------------------------------------------
 * Rutas de la entidad ListaCliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/listaCliente.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');
const gestionarListas = exigirPermiso(P.NOTIFICACIONES_LISTAS);

router.post('/listas/:id/miembros', autenticar, id, gestionarListas, exigirCuerpo, c.actualizarMiembros);
router.post('/listas/:id/importacion', autenticar, id, gestionarListas, exigirCuerpo, c.importar);
router.get('/listas/:id/exportacion', autenticar, id, gestionarListas, c.exportar);

module.exports = router;
