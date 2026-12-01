/**
 * controllers/recompensa.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Recompensa (models/Recompensa.js -> services/recompensa.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const recompensaService = require('../services/recompensa.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class RecompensaController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await recompensaService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('recompensas'), datos, total, pagina, limite });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await recompensaService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Recompensa'), datos });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await recompensaService.crear(req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.PUNTOS.RECOMPENSA_REGISTRADA, datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await recompensaService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PUNTOS.RECOMPENSA_ACTUALIZADA, datos });
  });
}

module.exports = new RecompensaController();
