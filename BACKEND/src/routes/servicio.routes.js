/**
 * routes/servicio.routes.js  ->  /api/v1/servicios, /api/v1/indicadores/servicios-solicitados, /api/v1/reportes/servicios
 * ---------------------------------------------------------------------
 * Rutas de la entidad Servicio: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/servicios', '/api/v1/indicadores/servicios-solicitados', '/api/v1/reportes/servicios'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/servicio.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const servicios = express.Router();
const indicadores = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

servicios.get('/', autenticar, exigirPermiso(P.SERVICIOS_VER), c.listar);
servicios.post('/', autenticar, exigirPermiso(P.SERVICIOS_CREAR), exigirCuerpo, c.crear);
servicios.get('/:id', autenticar, id, exigirPermiso(P.SERVICIOS_VER), c.obtener);
servicios.put('/:id', autenticar, id, exigirPermiso(P.SERVICIOS_EDITAR), exigirCuerpo, c.actualizar);
servicios.patch('/:id', autenticar, id, exigirPermiso(P.SERVICIOS_EDITAR), exigirCuerpo, c.actualizar);
servicios.patch('/:id/estado', autenticar, id, exigirPermiso(P.SERVICIOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
indicadores.get('/', autenticar, exigirPermiso(P.INDICADORES_VER), c.serviciosSolicitados); // 020 HU-141
reportes.get('/', autenticar, exigirPermiso(P.SERVICIOS_REPORTE), c.reporte); // 010 HU-66

module.exports = { servicios, indicadores, reportes };
