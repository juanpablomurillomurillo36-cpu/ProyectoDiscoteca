/**
 * controllers/evento.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Evento (models/Evento.js -> services/evento.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const eventoService = require('../services/evento.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { mensajeIndicador } = require('../utils/indicadores');

class EventoController {
  misEventos = async (req, res, next) => {
    try {
      const datos = await eventoService.misEventos(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.LISTA('eventos'), datos });
    } catch (error) {
      return next(error);
    }
  };

  solicitarFiesta = async (req, res, next) => {
    try {
      const datos = await eventoService.solicitarFiesta(req.usuario, req.body);
      return respuesta.creado(res, { mensaje: MENSAJES.FIESTA.SOLICITADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  miEvento = async (req, res, next) => {
    try {
      const datos = await eventoService.detalleFiesta(req.usuario, req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Evento'), datos });
    } catch (error) {
      return next(error);
    }
  };

  modificarFiesta = async (req, res, next) => {
    try {
      const datos = await eventoService.modificarFiesta(req.usuario, req.idsValidados.id, req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cancelarFiesta = async (req, res, next) => {
    try {
      const datos = await eventoService.cancelarFiesta(req.usuario, req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.CANCELADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  // ---------- /eventos ----------
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await eventoService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.EVENTO.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('eventos');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await eventoService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/eventos/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.EVENTO.REGISTRADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await eventoService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Evento'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await eventoService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ACTUALIZADO, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await eventoService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  /** DELETE = cancelacion logica (requiere ?motivo o cuerpo con motivo). */
  cancelar = async (req, res, next) => {
    try {
      await eventoService.cambiarEstado(req.idsValidados.id, { estado: 'cancelado', motivo: req.body?.motivo ?? req.query.motivo }, req.usuario);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  };

  asistentes = async (req, res, next) => {
    try {
      const datos = await eventoService.asistentes(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.ASISTENTES, datos });
    } catch (error) {
      return next(error);
    }
  };

  // ---------- cartelera publica y portal del cliente ----------
  cartelera = async (req, res, next) => {
    try {
      const datos = await eventoService.cartelera(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.FIESTA.CARTELERA, datos });
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await eventoService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.EVENTO.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-145 (spec 020): indicador de desempeno. */
  tematicosVsPrivadas = async (req, res, next) => {
    try {
      const datos = await eventoService.tematicosVsPrivadas(req.query);
      return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.COMPARATIVO), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new EventoController();
