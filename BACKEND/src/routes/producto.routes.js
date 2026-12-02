/**
 * routes/producto.routes.js  ->  /api/v1/productos, /api/v1/reportes
 * ---------------------------------------------------------------------
 * Rutas de la entidad Producto: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/producto.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/productos', autenticar, exigirPermiso(P.PRODUCTOS_VER), c.listar);
router.post('/productos', autenticar, exigirPermiso(P.PRODUCTOS_CREAR), exigirCuerpo, c.crear);
router.get('/productos/alertas', autenticar, exigirPermiso(P.PRODUCTOS_VER), c.alertas); // antes de "/:id"
router.get('/productos/:id', autenticar, id, exigirPermiso(P.PRODUCTOS_VER), c.obtener);
router.put('/productos/:id', autenticar, id, exigirPermiso(P.PRODUCTOS_EDITAR), exigirCuerpo, c.actualizar);
router.post('/productos/:id/existencia-inicial', autenticar, id, exigirPermiso(P.PRODUCTOS_EXISTENCIAS), exigirCuerpo, c.existenciaInicial);
router.post('/productos/:id/ajustes', autenticar, id, exigirPermiso(P.PRODUCTOS_EXISTENCIAS), exigirCuerpo, c.ajustar);
router.patch('/productos/:id/limites', autenticar, id, exigirPermiso(P.PRODUCTOS_LIMITES), exigirCuerpo, c.definirLimites);
router.patch('/productos/:id/estado', autenticar, id, exigirPermiso(P.PRODUCTOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.get('/reportes/inventario', autenticar, exigirPermiso(P.PRODUCTOS_REPORTE), c.reporte); // 005 HU-31

module.exports = router;
