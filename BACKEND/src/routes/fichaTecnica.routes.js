/**
 * routes/fichaTecnica.routes.js  ->  /api/v1/fichas-tecnicas, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad FichaTecnica: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/fichaTecnica.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/fichas-tecnicas', autenticar, exigirPermiso(P.FICHAS_VER), c.listar);
router.post('/fichas-tecnicas', autenticar, exigirPermiso(P.FICHAS_CREAR), exigirCuerpo, c.crear);
router.get('/fichas-tecnicas/:id', autenticar, id, exigirPermiso(P.FICHAS_VER), c.obtener);
router.put('/fichas-tecnicas/:id', autenticar, id, exigirPermiso(P.FICHAS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/fichas-tecnicas/:id/estado', autenticar, id, exigirPermiso(P.FICHAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.delete('/fichas-tecnicas/:id', autenticar, id, exigirPermiso(P.FICHAS_CAMBIAR_ESTADO), c.cancelar);
router.get('/reportes/fichas-tecnicas', autenticar, exigirPermiso(P.FICHAS_REPORTE), c.reporte); // 014 HU-98

module.exports = router;
