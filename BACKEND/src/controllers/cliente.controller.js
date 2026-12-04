/**
 * controllers/cliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Cliente (models/Cliente.js -> services/cliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const clienteService = require('../services/cliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { ESTADO } = require('../utils/constants');
const { mensajeIndicador } = require('../utils/indicadores');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class ClienteController {
  // ---------- registro en linea y perfil (HU-47, HU-48) ----------
  registrarEnLinea = async (req, res, next) => {
    try {
      const resultado = await clienteService.registrarEnLinea(req.body, { ip: req.ip });
      return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE.REGISTRO_EXITOSO, datos: resultado });
    } catch (error) {
      return next(error);
    }
  };

  miPerfil = async (req, res, next) => {
    try {
      const perfil = await clienteService.miPerfil(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.PERFIL, datos: perfil });
    } catch (error) {
      return next(error);
    }
  };

  actualizarMiPerfil = async (req, res, next) => {
    try {
      const cliente = await clienteService.actualizarMiPerfil(req.usuario, req.body);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.PERFIL_ACTUALIZADO, datos: cliente });
    } catch (error) {
      return next(error);
    }
  };

  miQr = async (req, res, next) => {
    try {
      const datos = await clienteService.miQr(req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.QR, datos });
    } catch (error) {
      return next(error);
    }
  };

  // ---------- /clientes (HU-42..HU-46) ----------
  listar = async (req, res, next) => {
    try {
      const { datos, total, pagina, limite, busqueda } = await clienteService.listar(req.query);
      const mensaje = busqueda !== null && total === 0 ? MENSAJES.CLIENTE.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('clientes');
      return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
    } catch (error) {
      return next(error);
    }
  };

  crear = async (req, res, next) => {
    try {
      const cliente = await clienteService.crear(req.body, req.usuario);
      res.set('Location', `/api/v1/clientes/${cliente.id}`);
      return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE.REGISTRADO, datos: cliente });
    } catch (error) {
      return next(error);
    }
  };

  obtener = async (req, res, next) => {
    try {
      const detalle = await clienteService.obtenerDetalle(req.idsValidados.id);
      return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Cliente'), datos: detalle });
    } catch (error) {
      return next(error);
    }
  };

  actualizar = async (req, res, next) => {
    try {
      const cliente = await clienteService.actualizar(req.idsValidados.id, req.body, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.ACTUALIZADO, datos: cliente });
    } catch (error) {
      return next(error);
    }
  };

  cambiarEstado = async (req, res, next) => {
    try {
      const cliente = await clienteService.cambiarEstado(req.idsValidados.id, req.body?.estado, req.usuario);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.ESTADO_ACTUALIZADO(cliente.estado), datos: cliente });
    } catch (error) {
      return next(error);
    }
  };

  eliminar = async (req, res, next) => {
    try {
      await clienteService.cambiarEstado(req.idsValidados.id, ESTADO.INACTIVO, req.usuario);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  };

  reporte = async (req, res, next) => {
    try {
      const reporte = await clienteService.reporte(req.query);
      return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.REPORTE, datos: reporte });
    } catch (error) {
      return next(error);
    }
  };

  /** HU-140 (spec 020): indicador de desempeno. */
  topClientes = async (req, res, next) => {
    try {
      const datos = await clienteService.topClientes(req.query);
      return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.TOP_CLIENTES), datos });
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = new ClienteController();
