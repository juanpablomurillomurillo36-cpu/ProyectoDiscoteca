/**
 * routes/empleado.routes.js  ->  /api/v1/empleados, /api/v1/reportes/empleados
 * ---------------------------------------------------------------------
 * Rutas de la entidad Empleado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/empleados', '/api/v1/reportes/empleados'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/empleado.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const empleados = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

empleados.get('/', autenticar, exigirPermiso(P.EMPLEADOS_VER), c.listar);
empleados.post('/', autenticar, exigirPermiso(P.EMPLEADOS_CREAR), exigirCuerpo, c.crear);
empleados.get('/:id', autenticar, id, exigirPermiso(P.EMPLEADOS_VER), c.obtener);
empleados.put('/:id', autenticar, id, exigirPermiso(P.EMPLEADOS_EDITAR), exigirCuerpo, c.actualizar);
empleados.patch('/:id/estado', autenticar, id, exigirPermiso(P.EMPLEADOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reportes.get('/', autenticar, exigirPermiso(P.EMPLEADOS_REPORTE), c.reporte); // 011 HU-75

module.exports = { empleados, reportes };
