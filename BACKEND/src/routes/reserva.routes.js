/**
 * routes/reserva.routes.js  ->  /api/v1/clientes, /api/v1/reservas, /api/v1/reportes/reservas
 * ---------------------------------------------------------------------
 * Rutas de la entidad Reserva: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/clientes', '/api/v1/reservas', '/api/v1/reportes/reservas'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/reserva.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const clientes = express.Router();
const reservas = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

clientes.get('/me/reservas', autenticar, exigirPermiso(P.RESERVAS_PROPIAS), c.misReservas);
clientes.post('/me/reservas', autenticar, exigirPermiso(P.RESERVAS_PROPIAS), exigirCuerpo, c.reservarComoCliente);
clientes.patch('/me/reservas/:id/cancelacion', autenticar, id, exigirPermiso(P.RESERVAS_PROPIAS), c.cancelarComoCliente);
reservas.get('/', autenticar, exigirPermiso(P.RESERVAS_VER), c.listar);
reservas.post('/', autenticar, exigirPermiso(P.RESERVAS_CREAR), exigirCuerpo, c.crear);
reservas.get('/:id', autenticar, id, exigirPermiso(P.RESERVAS_VER), c.obtener);
reservas.put('/:id', autenticar, id, exigirPermiso(P.RESERVAS_EDITAR), exigirCuerpo, c.actualizar);
reservas.patch('/:id/estado', autenticar, id, exigirPermiso(P.RESERVAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reservas.delete('/:id', autenticar, id, exigirPermiso(P.RESERVAS_ELIMINAR), c.eliminar);
reportes.get('/', autenticar, exigirPermiso(P.RESERVAS_REPORTE), c.reporte); // 013 HU-87

module.exports = { clientes, reservas, reportes };
