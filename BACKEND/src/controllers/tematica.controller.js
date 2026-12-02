/**
 * controllers/tematica.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Tematica (models/Tematica.js -> services/tematica.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const tematicaService = require('../services/tematica.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');
const { mensajeIndicador } = require('../utils/indicadores');

class TematicaController {
  // ---------- /tematicas ----------
  listar = capturarAsync(async (req, res) => {
    const datos = await tematicaService.listar();
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('tematicas'), datos });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await tematicaService.crear(req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.TEMATICA.REGISTRADA, datos });
  });

  /** HU-144 (spec 020): indicador de desempeno. */
  topTematicas = capturarAsync(async (req, res) => {
    const datos = await tematicaService.topTematicas(req.query);
    return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.TOP_TEMATICAS), datos });
  });
}

module.exports = new TematicaController();
