/**
 * controllers/configAlertasStock.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad ConfigAlertasStock (models/ConfigAlertasStock.js -> services/configAlertasStock.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const configAlertasStockService = require('../services/configAlertasStock.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class ConfigAlertasStockController {
  // ---- /configuracion/alertas-stock (HU-32) ----
  obtener = capturarAsync(async (req, res) => {
    const config = await configAlertasStockService.obtenerConfiguracion();
    return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.OBTENIDA, datos: config });
  });

  actualizar = capturarAsync(async (req, res) => {
    const config = await configAlertasStockService.actualizarConfiguracion(req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.ACTUALIZADA, datos: config });
  });

  enviarResumen = capturarAsync(async (req, res) => {
    const resultado = await configAlertasStockService.enviarResumenSiCorresponde({ forzar: true });
    return respuesta.exito(res, { mensaje: MENSAJES.CONFIG_ALERTAS.RESUMEN(resultado.productos), datos: resultado });
  });
}

module.exports = new ConfigAlertasStockController();
