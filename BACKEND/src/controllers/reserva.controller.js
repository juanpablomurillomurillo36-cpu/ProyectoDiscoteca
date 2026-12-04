/**
 * controllers/reserva.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Reserva (models/Reserva.js -> services/reserva.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const reservaService = require('../services/reserva.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');

class ReservaController {
  // ---------- /clientes/me/reservas (HU-88) ----------
  misReservas = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite } = await reservaService.misReservas(req.usuario, req.query);
      return respuesta.listado(res, { mensaje: MENSAJES.EXITO.LISTA('reservas'), datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  reservarComoCliente = async (req, res, next) => {
    try {
      const datos = await reservaService.reservarComoCliente(req.usuario, req.body);
      return respuesta.creado(res, { mensaje: MENSAJES.RESERVA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cancelarComoCliente = async (req, res, next) => {
    try {
      const datos = await reservaService.cancelarComoCliente(req.usuario, req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.RESERVA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  // ---------- /reservas (HU-82..HU-87) ----------
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, hayFiltros } = await reservaService.listar(req.query);
      const mensaje = hayFiltros && total === 0 ? MENSAJES.RESERVA.NO_ENCONTRADA : MENSAJES.EXITO.LISTA('reservas');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const datos = await reservaService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/reservas/${datos.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.RESERVA.REGISTRADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const datos = await reservaService.obtenerPorId(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Reserva'), datos });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const datos = await reservaService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.RESERVA.ACTUALIZADA, datos });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const datos = await reservaService.cambiarEstado(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.RESERVA.ESTADO_ACTUALIZADO(datos.estado), datos });
    } catch (error) {
      return next(error);
    }
  };

  eliminar = async (req, res, next) => {
    try {
      await reservaService.eliminar(req.idsValidados.id, req.usuario);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const datos = await reservaService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.RESERVA.REPORTE, datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ReservaController();
