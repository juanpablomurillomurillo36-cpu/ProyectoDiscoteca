/**
 * routes/cliente.routes.js  ->  /api/v1/auth, /api/v1/clientes, /api/v1/indicadores, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Cliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/cliente.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.post('/auth/registro', exigirCuerpo, c.registrarEnLinea);
router.get('/clientes/me', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.miPerfil);
router.put('/clientes/me', autenticar, exigirPermiso(P.CLIENTES_PERFIL), exigirCuerpo, c.actualizarMiPerfil);
router.get('/clientes/me/qr', autenticar, exigirPermiso(P.CLIENTES_PERFIL), c.miQr);
router.get('/clientes', autenticar, exigirPermiso(P.CLIENTES_VER), c.listar);
router.post('/clientes', autenticar, exigirPermiso(P.CLIENTES_CREAR), exigirCuerpo, c.crear);
router.get('/clientes/:id', autenticar, id, exigirPermiso(P.CLIENTES_VER), c.obtener);
router.put('/clientes/:id', autenticar, id, exigirPermiso(P.CLIENTES_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/clientes/:id/estado', autenticar, id, exigirPermiso(P.CLIENTES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.delete('/clientes/:id', autenticar, id, exigirPermiso(P.CLIENTES_CAMBIAR_ESTADO), c.eliminar);
router.get('/indicadores/top-clientes', autenticar, exigirPermiso(P.INDICADORES_VER), c.topClientes); // 020 HU-140
router.get('/reportes/clientes', autenticar, exigirPermiso(P.CLIENTES_REPORTE), c.reporte); // 007 HU-46

module.exports = router;
