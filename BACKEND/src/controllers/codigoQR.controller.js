/**
 * controllers/codigoQR.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CodigoQR (models/CodigoQR.js -> services/codigoQR.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const codigoQRService = require('../services/codigoQR.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class CodigoQRController {
  // ---------- QR ----------
  regenerar = capturarAsync(async (req, res) => {
    const qr = await codigoQRService.regenerar(req.idsValidados.id, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.INGRESO.QR_GENERADO, datos: qr });
  });

  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite } = await codigoQRService.listar(req.query);
    return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('codigos QR'), datos, total, pagina, limite });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const qr = await codigoQRService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.QR_DESACTIVADO, datos: qr });
  });

  consultarPorToken = capturarAsync(async (req, res) => {
    const datos = await codigoQRService.consultarPorToken(req.params.token);
    return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.CONSULTA_QR, datos });
  });
}

module.exports = new CodigoQRController();
