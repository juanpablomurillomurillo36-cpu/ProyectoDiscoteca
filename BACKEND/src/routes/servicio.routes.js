/**
 * routes/servicio.routes.js  ->  /api/v1/servicios, /api/v1/indicadores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Servicio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/servicio.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/servicios', autenticar, exigirPermiso(P.SERVICIOS_VER), c.listar);
router.post('/servicios', autenticar, exigirPermiso(P.SERVICIOS_CREAR), exigirCuerpo, c.crear);
router.get('/servicios/:id', autenticar, id, exigirPermiso(P.SERVICIOS_VER), c.obtener);
router.put('/servicios/:id', autenticar, id, exigirPermiso(P.SERVICIOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/servicios/:id', autenticar, id, exigirPermiso(P.SERVICIOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/servicios/:id/estado', autenticar, id, exigirPermiso(P.SERVICIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/indicadores/servicios-solicitados', autenticar, exigirPermiso(P.INDICADORES_VER), c.serviciosSolicitados); // 020 HU-141
router.get('/reportes/servicios', autenticar, exigirPermiso(P.SERVICIOS_REPORTE), c.reporte); // 010 HU-66

module.exports = router;
