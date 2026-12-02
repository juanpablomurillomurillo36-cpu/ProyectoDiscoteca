/**
 * controllers/documentoProveedor.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad DocumentoProveedor (models/DocumentoProveedor.js -> services/documentoProveedor.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const documentoProveedorService = require('../services/documentoProveedor.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');

class DocumentoProveedorController {
  /** POST /proveedores/:id/documentos  (HU-20 esc. 2) */
  agregar = capturarAsync(async (req, res) => {
    const documento = await documentoProveedorService.agregar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.creado(res, { mensaje: MENSAJES.PROVEEDOR.DOCUMENTO_REGISTRADO, datos: documento });
  });
}

module.exports = new DocumentoProveedorController();
