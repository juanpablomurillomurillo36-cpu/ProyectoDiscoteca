/**
 * routes/empleado.routes.js  ->  /api/v1/empleados, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Empleado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/empleado.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/empleados', autenticar, exigirPermiso(P.EMPLEADOS_VER), c.listar);
router.post('/empleados', autenticar, exigirPermiso(P.EMPLEADOS_CREAR), exigirCuerpo, c.crear);
router.get('/empleados/:id', autenticar, id, exigirPermiso(P.EMPLEADOS_VER), c.obtener);
router.put('/empleados/:id', autenticar, id, exigirPermiso(P.EMPLEADOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/empleados/:id/estado', autenticar, id, exigirPermiso(P.EMPLEADOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/reportes/empleados', autenticar, exigirPermiso(P.EMPLEADOS_REPORTE), c.reporte); // 011 HU-75

module.exports = router;
