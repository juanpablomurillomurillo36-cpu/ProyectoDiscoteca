/**
 * routes/categoriaEmpleado.routes.js  ->  /api/v1/categorias-empleados
 * ---------------------------------------------------------------------
 * Rutas de la entidad CategoriaEmpleado: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/categoriaEmpleado.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/categorias-empleados', autenticar, exigirPermiso(P.CATEGORIAS_EMPLEADOS_VER), c.listar);
router.post('/categorias-empleados', autenticar, exigirPermiso(P.CATEGORIAS_EMPLEADOS_CREAR), exigirCuerpo, c.crear);
router.get('/categorias-empleados/:id', autenticar, id, exigirPermiso(P.CATEGORIAS_EMPLEADOS_VER), c.obtener);
router.put('/categorias-empleados/:id', autenticar, id, exigirPermiso(P.CATEGORIAS_EMPLEADOS_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/categorias-empleados/:id/estado', autenticar, id, exigirPermiso(P.CATEGORIAS_EMPLEADOS_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);

module.exports = router;
