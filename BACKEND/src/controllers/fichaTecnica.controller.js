/**
 * controllers/fichaTecnica.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad FichaTecnica (models/FichaTecnica.js -> services/fichaTecnica.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const fichaTecnicaService = require('../services/fichaTecnica.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class FichaTecnicaController {
  // ---------- /fichas-tecnicas ----------
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await fichaTecnicaService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.FICHA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('fichas tecnicas');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await fichaTecnicaService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/fichas-tecnicas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.FICHA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await fichaTecnicaService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Ficha tecnica'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await fichaTecnicaService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.FICHA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await fichaTecnicaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.FICHA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  cancelar = async (req, res, next) => {
    try {
      await fichaTecnicaService.cambiarEstado(req.idsValidados.id, { estado: 'cancelado', nota: req.body?.nota }, req.usuario);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await fichaTecnicaService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.FICHA.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new FichaTecnicaController();
