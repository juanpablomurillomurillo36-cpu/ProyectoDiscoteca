/**
 * controllers/cliente.controller.js
 * ---------------------------------------------------------------------
 * Controlador de la entidad Cliente (models/Cliente.js -> services/cliente.service.js).
 * Delgado: lee req, llama a su service y responde. Sin SQL ni reglas de negocio.
 */

const clienteService = require('../services/cliente.service');
const respuesta = require('../utils/respuesta');
const MENSAJES = require('../utils/mensajes');
const { capturarAsync } = require('../middleware/errorHandler');
const { ESTADO } = require('../utils/constants');
const { mensajeIndicador } = require('../utils/indicadores');

/** Datos del cliente HTTP para la bitacora de accesos (003, FR-003). */
function contextoDe(req) {
  return { ip: req.ip ?? null, userAgent: req.get('user-agent') ?? '' };
}

class ClienteController {
  // ---------- registro en linea y perfil (HU-47, HU-48) ----------
  registrarEnLinea = capturarAsync(async (req, res) => {
    const resultado = await clienteService.registrarEnLinea(req.body, { ip: req.ip });
    return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE.REGISTRO_EXITOSO, datos: resultado });
  });

  miPerfil = capturarAsync(async (req, res) => {
    const perfil = await clienteService.miPerfil(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.PERFIL, datos: perfil });
  });

  actualizarMiPerfil = capturarAsync(async (req, res) => {
    const cliente = await clienteService.actualizarMiPerfil(req.usuario, req.body);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.PERFIL_ACTUALIZADO, datos: cliente });
  });

  miQr = capturarAsync(async (req, res) => {
    const datos = await clienteService.miQr(req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.QR, datos });
  });

  // ---------- /clientes (HU-42..HU-46) ----------
  listar = capturarAsync(async (req, res) => {
    const { datos, total, pagina, limite, busqueda } = await clienteService.listar(req.query);
    const mensaje = busqueda !== null && total === 0 ? MENSAJES.CLIENTE.NO_ENCONTRADO : MENSAJES.EXITO.LISTA('clientes');
    return respuesta.listado(res, { mensaje, datos, total, pagina, limite });
  });

  crear = capturarAsync(async (req, res) => {
    const cliente = await clienteService.crear(req.body, req.usuario);
    res.set('Location', `/api/v1/clientes/${cliente.id}`);
    return respuesta.creado(res, { mensaje: MENSAJES.CLIENTE.REGISTRADO, datos: cliente });
  });

  obtener = capturarAsync(async (req, res) => {
    const detalle = await clienteService.obtenerDetalle(req.idsValidados.id);
    return respuesta.exito(res, { mensaje: MENSAJES.EXITO.DETALLE('Cliente'), datos: detalle });
  });

  actualizar = capturarAsync(async (req, res) => {
    const cliente = await clienteService.actualizar(req.idsValidados.id, req.body, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.ACTUALIZADO, datos: cliente });
  });

  cambiarEstado = capturarAsync(async (req, res) => {
    const cliente = await clienteService.cambiarEstado(req.idsValidados.id, req.body?.estado, req.usuario);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.ESTADO_ACTUALIZADO(cliente.estado), datos: cliente });
  });

  eliminar = capturarAsync(async (req, res) => {
    await clienteService.cambiarEstado(req.idsValidados.id, ESTADO.INACTIVO, req.usuario);
    return res.status(204).end();
  });

  reporte = capturarAsync(async (req, res) => {
    const reporte = await clienteService.reporte(req.query);
    return respuesta.exito(res, { mensaje: MENSAJES.CLIENTE.REPORTE, datos: reporte });
  });

  /** HU-140 (spec 020): indicador de desempeno. */
  topClientes = capturarAsync(async (req, res) => {
    const datos = await clienteService.topClientes(req.query);
    return respuesta.exito(res, { mensaje: mensajeIndicador(datos, MENSAJES.INDICADOR.TOP_CLIENTES), datos });
  });
}

module.exports = new ClienteController();
