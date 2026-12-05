/**
 * routes/ubicacion.routes.js  ->  /api/v1/ubicaciones
 * ---------------------------------------------------------------------
 * Departamentos y municipios de Colombia (DIVIPOLA del DANE). Publicas: las usan
 * el registro en linea y los formularios de cliente para elegir lugares reales.
 */

const express = require('express');
const c = require('../controllers/ubicacion.controller');

const router = express.Router();

router.get('/departamentos', c.departamentos);
router.get('/departamentos/:codigo/municipios', c.municipios);

module.exports = router;
