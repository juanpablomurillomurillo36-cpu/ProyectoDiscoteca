/**
 * routes/agendaEmpleado.routes.js  ->  /api/v1/agenda-empleados, /api/v1/indicadores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad AgendaEmpleado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/agendaEmpleado.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/agenda-empleados', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_VER), c.listar);
router.post('/agenda-empleados', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.programar);
router.get('/agenda-empleados/:id', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_VER), c.obtener);
router.put('/agenda-empleados/:id', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.actualizar);
router.patch('/agenda-empleados/:id/estado', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.cambiarEstado);
router.get('/indicadores/programacion-servicios', autenticar, exigirPermiso(P.INDICADORES_VER), c.programacionServicios); // 020 HU-142
router.get('/reportes/agenda-empleados', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_REPORTE), c.reporte); // 012 HU-80

module.exports = router;
