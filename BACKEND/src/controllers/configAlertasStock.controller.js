/**
 * controllers/configAlertasStock.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigAlertasStock (models/ConfigAlertasStock.js -> services/configAlertasStock.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configAlertasStockService = require('../services/configAlertasStock.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ConfigAlertasStockController {
  // ---- /configuracion/alertas-stock (HU-32) ----
  obtener = async (req, res, next) => {
    try {
      const config = await configAlertasStockService.obtenerConfiguracion();
      return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.OBTENIDA, datos: config });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const config = await configAlertasStockService.actualizarConfiguracion(req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.ACTUALIZADA, datos: config });
    } catch (error) {
      return next(error);
    }
  };

  enviarResumen = async (req, res, next) => {
    try {
      const resultado = await configAlertasStockService.enviarResumenSiCorresponde({ forzar: true });
      return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.RESUMEN(resultado.productos), datos: resultado });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ConfigAlertasStockController();
