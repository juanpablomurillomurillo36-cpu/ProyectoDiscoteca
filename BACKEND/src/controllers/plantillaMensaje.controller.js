/**
 * controllers/plantillaMensaje.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad PlantillaMensaje (models/PlantillaMensaje.js -> services/plantillaMensaje.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const plantillaMensajeService = require('../services/plantillaMensaje.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class PlantillaMensajeController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await plantillaMensajeService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('plantillas'), datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await plantillaMensajeService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/plantillas/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.PLANTILLA.REGISTRADA, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await plantillaMensajeService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Plantilla'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await plantillaMensajeService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.ACTUALIZADA, datos });
  });

  eliminar = capturarAsync(async (req, res) => {
    await plantillaMensajeService.eliminar(req.idsValidados.id, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.ELIMINADA });
  });

  duplicar = capturarAsync(async (req, res) => {
    const datos = await plantillaMensajeService.duplicar(req.idsValidados.id, req.usuario);
    res.set('Location', `/api/v1/plantillas/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.PLANTILLA.DUPLICADA, datos });
  });

  enviarPrueba = capturarAsync(async (req, res) => {
    const datos = await plantillaMensajeService.enviarPrueba(req.idsValidados.id, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.PLANTILLA.PRUEBA_ENVIADA(datos.canal), datos });
  });
}

module.exports = new PlantillaMensajeController();
