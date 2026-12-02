/**
 * routes/categoriaCliente.routes.js  ->  /api/v1/categorias-clientes
 * ---------------------------------------------------------------------
 * Rutas de la entidad CategoriaCliente: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1/categorias-clientes', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/categoriaCliente.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');

router.get('/', autenticar, exigirPermiso(P.CATEGORIAS_CLIENTES_VER), c.listar);
router.post('/', autenticar, exigirPermiso(P.CATEGORIAS_CLIENTES_CREAR), exigirCuerpo, c.crear);
router.get('/:id', autenticar, id, exigirPermiso(P.CATEGORIAS_CLIENTES_VER), c.obtener);
router.put('/:id', autenticar, id, exigirPermiso(P.CATEGORIAS_CLIENTES_EDITAR), exigirCuerpo, c.actualizar);
router.patch('/:id/estado', autenticar, id, exigirPermiso(P.CATEGORIAS_CLIENTES_CAMBIAR_ESTADO), exigirCuerpo, c.cambiarEstado);
router.delete('/:id', autenticar, id, exigirPermiso(P.CATEGORIAS_CLIENTES_CAMBIAR_ESTADO), c.eliminar);

module.exports = router;
