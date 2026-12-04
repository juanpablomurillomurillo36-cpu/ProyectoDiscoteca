/**
 * controllers/codigoQR.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad CodigoQR (models/CodigoQR.js -> services/codigoQR.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const codigoQRService = require('../services/codigoQR.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class CodigoQRController {
  // ---------- QR ----------
  regenerar = async (req, res, next) => {
    try {
      const qr = await codigoQRService.regenerar(req.idsValidados.id, req.usuario);
      return respuesta.creado(res, { mensaje: MENSAJES.INGRESO.QR_GENERADO, datos: qr });
    } catch (error) {
      return next(error);
    }
  };

  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await codigoQRService.listar(req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('codigos QR'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const qr = await codigoQRService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.QR_DESACTIVADO, datos: qr });
    } catch (error) {
      return next(error);
    }
  };

  consultarPorToken = async (req, res, next) => {
    try {
      const datos = await codigoQRService.consultarPorToken(req.params.token);
      return respuesta.exito(res, { mensaje: MENSAJES.INGRESO.CONSULTA_QR, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new CodigoQRController();
