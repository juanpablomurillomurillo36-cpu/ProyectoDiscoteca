/**
 * controllers/proveedor.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Proveedor (models/Proveedor.js -> services/proveedor.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const proveedorService = require('../services/proveedor.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ProveedorController {
  /** GET /proveedores  (HU-21) */
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await proveedorService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.PROVEEDOR.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('proveedores');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  /** POST /proveedores  (HU-20) */
  crear = async (req, res, next) => {
    try {
      const proveedor = await proveedorService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/proveedores/${proveedor.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.PROVEEDOR.REGISTRADO, datos: proveedor });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /proveedores/:id  (HU-21) */
  obtener = async (req, res, next) => {
    try {
      const proveedor = await proveedorService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Proveedor'), datos: proveedor });
    } catch (error) {
      return next(error);
    }
  };

  /** PUT /proveedores/:id  (HU-22) */
  actualizar = async (req, res, next) => {
    try {
      const proveedor = await proveedorService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PROVEEDOR.ACTUALIZADO, datos: proveedor });
    } catch (error) {
      return next(error);
    }
  };

  /** PATCH /proveedores/:id/estado  (HU-23) */
  cambiarEstado = async (req, res, next) => {
    try {
      const proveedor = await proveedorService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.PROVEEDOR.ESTADO_ACTUALIZADO(proveedor.estado), datos: proveedor });
    } catch (error) {
      return next(error);
    }
  };

  /** GET /reportes/proveedores  (HU-24) */
  reporte = async (req, res, next) => {
    try {
      const reporte = await proveedorService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.PROVEEDOR.REPORTE, datos: reporte });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ProveedorController();
