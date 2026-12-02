/**
 * routes/producto.routes.js  ->  /api/v1/productos, /api/v1/reportes/inventario
 * ---------------------------------------------------------------------
 * Rutas de la entidad Producto: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con un app.use por prefijo
 * ('/api/v1/productos', '/api/v1/reportes/inventario'). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/producto.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const productos = express.Router();
const reportes = express.Router();
const id = validarIdNumerico('id');

productos.get('/', autenticar, exigirPermiso(P.PRODUCTOS_VER), c.listar);
productos.post('/', autenticar, exigirPermiso(P.PRODUCTOS_CREAR), exigirCuerpo, c.crear);
productos.get('/alertas', autenticar, exigirPermiso(P.PRODUCTOS_VER), c.alertas); // antes de "/:id"
productos.get('/:id', autenticar, id, exigirPermiso(P.PRODUCTOS_VER), c.obtener);
productos.put('/:id', autenticar, id, exigirPermiso(P.PRODUCTOS_EDITAR), exigirCuerpo, c.actualizar);
productos.post('/:id/existencia-inicial', autenticar, id, exigirPermiso(P.PRODUCTOS_EXISTENCIAS), exigirCuerpo, c.existenciaInicial);
productos.post('/:id/ajustes', autenticar, id, exigirPermiso(P.PRODUCTOS_EXISTENCIAS), exigirCuerpo, c.ajustar);
productos.patch('/:id/limites', autenticar, id, exigirPermiso(P.PRODUCTOS_LIMITES), exigirCuerpo, c.definirLimites);
productos.patch('/:id/estado', autenticar, id, exigirPermiso(P.PRODUCTOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
reportes.get('/', autenticar, exigirPermiso(P.PRODUCTOS_REPORTE), c.reporte); // 005 HU-31

module.exports = { productos, reportes };
