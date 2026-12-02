/**
 * routes/agendaEmpleado.routes.js  ->  /api/v1/agenda-empleados, /api/v1/indicadores/programacion-servicios, /api/v1/reportes/agenda-empleados
 * ---------------------------------------------------------------------
 * Rutas de la entidad AgendaEmpleado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/agenda-empleados', '/api/v1/indicadores/programacion-servicios', '/api/v1/reportes/agenda-empleados'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/agendaEmpleado.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const agendaEmpleados = express.Router();
const indicadores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

agendaEmpleados.get('/', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_VER), c.listar);
agendaEmpleados.post('/', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.programar);
agendaEmpleados.get('/:id', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_VER), c.obtener);
agendaEmpleados.put('/:id', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.actualizar);
agendaEmpleados.patch('/:id/estado', autenticar, id, exigirPermiso(P.AGENDA_EMPLEADOS_PROGRAMAR), exigirCuerpo, c.cambiarEstado);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.programacionServicios); // 020 HU-142
reportes.get('/', autenticar, exigirPermiso(P.AGENDA_EMPLEADOS_REPORTE), c.reporte); // 012 HU-80

module.exports = { agendaEmpleados, indicadores, reportes };
