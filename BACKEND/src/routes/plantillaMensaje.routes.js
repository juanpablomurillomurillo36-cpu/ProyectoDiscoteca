/**
 * routes/plantillaMensaje.routes.js  ->  /api/v1/plantillas
 * ---------------------------------------------------------------------
 * Rutas de la entidad PlantillaMensaje: verbo + URL completa + middlewares + controlador.
 * Se monta en config/app.js con app.use('/api/v1', ...). Cada ruta declara su
 * propia autenticacion (las publicas no llevan autenticar).
 */

const express = require('express');
const c = require('../controllers/plantillaMensaje.controller');
const { validarIdNumerico, exigirCuerpo } = require('../middleware/validarParametros');
const { autenticar, exigirPermiso, exigirAlgunPermiso } = require('../middleware/autenticacion');
const { PERMISOS: P } = require('../utils/constants');

const router = express.Router();
const id = validarIdNumerico('id');
const leerPlantillas = exigirAlgunPermiso(P.NOTIFICACIONES_PLANTILLAS, P.NOTIFICACIONES_CAMPANAS, P.NOTIFICACIONES_CUMPLEANOS);
const gestionarPlantillas = exigirPermiso(P.NOTIFICACIONES_PLANTILLAS);

router.get('/plantillas', autenticar, leerPlantillas, c.listar);
router.post('/plantillas', autenticar, gestionarPlantillas, exigirCuerpo, c.crear);
router.get('/plantillas/:id', autenticar, id, leerPlantillas, c.obtener);
router.put('/plantillas/:id', autenticar, id, gestionarPlantillas, exigirCuerpo, c.actualizar);
router.delete('/plantillas/:id', autenticar, id, gestionarPlantillas, c.eliminar);
router.post('/plantillas/:id/duplicado', autenticar, id, gestionarPlantillas, c.duplicar);
router.post('/plantillas/:id/prueba', autenticar, id, gestionarPlantillas, c.enviarPrueba);

module.exports = router;
