/**
 * routes/reserva.routes.js  ->  /api/v1/clientes, /api/v1/reservas, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Reserva: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/reserva.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/clientes/me/reservas', autenticar, exigirPermiso(P.RESERVAS_PROPIAS), c.misReservas);
router.post('/clientes/me/reservas', autenticar, exigirPermiso(P.RESERVAS_PROPIAS), exigirCuerpo, c.reservarComoCliente);
router.patch('/clientes/me/reservas/:id/cancelacion', autenticar, id, exigirPermiso(P.RESERVAS_PROPIAS), c.cancelarComoCliente);
router.get('/reservas', autenticar, exigirPermiso(P.RESERVAS_VER), c.listar);
router.post('/reservas', autenticar, exigirPermiso(P.RESERVAS_CREAR), exigirCuerpo, c.crear);
router.get('/reservas/:id', autenticar, id, exigirPermiso(P.RESERVAS_VER), c.obtener);
router.put('/reservas/:id', autenticar, id, exigirPermiso(P.RESERVAS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/reservas/:id/estado', autenticar, id, exigirPermiso(P.RESERVAS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.delete('/reservas/:id', autenticar, id, exigirPermiso(P.RESERVAS_ELIMINAR), c.eliminar);
router.get('/reportes/reservas', autenticar, exigirPermiso(P.RESERVAS_REPORTE), c.reporte); // 013 HU-87

module.exports = router;
