/**
 * controllers/fichaTecnica.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad FichaTecnica (models/FichaTecnica.js -> services/fichaTecnica.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const fichaTecnicaService = require('../services/fichaTecnica.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class FichaTecnicaController {
  // ---------- /fichas-tecnicas ----------
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await fichaTecnicaService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.FICHA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('fichas tecnicas');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const datos = await fichaTecnicaService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/fichas-tecnicas/${datos.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.FICHA.REGISTRADA, datos });
  });

  obtener = capturarAsync(async (req, res) => {
    const datos = await fichaTecnicaService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Ficha tecnica'), datos });
  });

  actualizar = capturarAsync(async (req, res) => {
    const datos = await fichaTecnicaService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.FICHA.ACTUALIZADA, datos });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const datos = await fichaTecnicaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.FICHA.ESTADO_ACTUALIZADO(datos.estado), datos });
  });

  cancelar = capturarAsync(async (req, res) => {
    await fichaTecnicaService.cambiarEstado(req.idsValidados.id, { estado: 'cancelado', nota: req.body?.nota }, req.usuario);
    return res.status(204).end();
  });

  reporte = capturarAsync(async (req, res) => {
    const datos = await fichaTecnicaService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.FICHA.REPORTE, datos });
  });
}

module.exports = new FichaTecnicaController();
