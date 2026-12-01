/**
 * controllers/compra.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Compra (models/Compra.js -> services/compra.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const compraService = require('../services/compra.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class CompraController {
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, hayFiltros } = await compraService.listar(req.query);
    const mensaje = hayFiltros && total === 0 ? MENSAJES.COMPRA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('compras');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const compra = await compraService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/compras/${compra.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.COMPRA.REGISTRADA, datos: compra });
  });

  obtener = capturarAsync(async (req, res) => {
    const compra = await compraService.obtenerPorId(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Compra'), datos: compra });
  });

  actualizar = capturarAsync(async (req, res) => {
    const compra = await compraService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.COMPRA.ACTUALIZADA, datos: compra });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const compra = await compraService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.COMPRA.ESTADO_ACTUALIZADO(compra.estado), datos: compra });
  });

  reporte = capturarAsync(async (req, res) => {
    const reporte = await compraService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.COMPRA.REPORTE, datos: reporte });
  });
}

module.exports = new CompraController();
