/**
 * config/app.js
 * ---------------------------------------------------------------------
 * Construye la aplicacion Express (sin ponerla a escuchar). Separarla de
 * index.js permite usarla en las pruebas con Supertest.
 *
 * Orden de los middlewares (importa):
 *   1. helmet  -> cabeceras de seguridad
 *   2. cors    -> solo los origenes de CORS_ORIGIN
 *   3. json    -> lee el cuerpo JSON
 *   4. logger  -> registra cada peticion
 *   5. rutas   -> una por tabla, cada una con su app.use (ver abajo)
 *   6. 404     -> ruta inexistente
 *   7. errores -> SIEMPRE al final
 *
 * Cada route llama solo a su controller, el controller a su service y el
 * service a su modelo: usuario.routes -> usuario.controller -> usuario.service -> models/Usuario.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./env');
const { registrarPeticion } = require('../middleware/logger');
const { rutaNoEncontrada, manejadorErrores, capturarAsync } = require('../middleware/errorHandler');
const db = require('./database');
const { ahoraISO } = require('../utils/fechas');

// Rutas: una por tabla (58). Cada una se monta abajo con su propio app.use.
const accesoRoutes = require('../routes/acceso.routes');
const adjuntoCompraRoutes = require('../routes/adjuntoCompra.routes');
const adjuntoEventoRoutes = require('../routes/adjuntoEvento.routes');
const adjuntoVipRoutes = require('../routes/adjuntoVip.routes');
const agendaEmpleadoRoutes = require('../routes/agendaEmpleado.routes');
const agendaEventoRoutes = require('../routes/agendaEvento.routes');
const agendaEventoServicioRoutes = require('../routes/agendaEventoServicio.routes');
const bitacoraRoutes = require('../routes/bitacora.routes');
const envioRoutes = require('../routes/envio.routes');
const campanaRoutes = require('../routes/campana.routes');
const categoriaClienteRoutes = require('../routes/categoriaCliente.routes');
const categoriaEmpleadoRoutes = require('../routes/categoriaEmpleado.routes');
const clienteRoutes = require('../routes/cliente.routes');
const clienteVipRoutes = require('../routes/clienteVip.routes');
const codigoQRRoutes = require('../routes/codigoQR.routes');
const codigoVinculacionRoutes = require('../routes/codigoVinculacion.routes');
const compraRoutes = require('../routes/compra.routes');
const configAforoRoutes = require('../routes/configAforo.routes');
const configAlertasStockRoutes = require('../routes/configAlertasStock.routes');
const configCumpleanosRoutes = require('../routes/configCumpleanos.routes');
const configRecordatorioRoutes = require('../routes/configRecordatorio.routes');
const detalleCompraRoutes = require('../routes/detalleCompra.routes');
const detallePedidoRoutes = require('../routes/detallePedido.routes');
const detalleReservaRoutes = require('../routes/detalleReserva.routes');
const detalleVentaRoutes = require('../routes/detalleVenta.routes');
const documentoProveedorRoutes = require('../routes/documentoProveedor.routes');
const empleadoRoutes = require('../routes/empleado.routes');
const espacioRoutes = require('../routes/espacio.routes');
const eventoRoutes = require('../routes/evento.routes');
const eventoServicioRoutes = require('../routes/eventoServicio.routes');
const fichaServicioRoutes = require('../routes/fichaServicio.routes');
const fichaTecnicaRoutes = require('../routes/fichaTecnica.routes');
const ingresoRoutes = require('../routes/ingreso.routes');
const intentoFallidoRoutes = require('../routes/intentoFallido.routes');
const listaClienteRoutes = require('../routes/listaCliente.routes');
const listaDestinatariosRoutes = require('../routes/listaDestinatarios.routes');
const movimientoInventarioRoutes = require('../routes/movimientoInventario.routes');
const movimientoPuntosRoutes = require('../routes/movimientoPuntos.routes');
const nivelVipRoutes = require('../routes/nivelVip.routes');
const notificacionEventoRoutes = require('../routes/notificacionEvento.routes');
const pedidoRoutes = require('../routes/pedido.routes');
const permisoRoutes = require('../routes/permiso.routes');
const plantillaMensajeRoutes = require('../routes/plantillaMensaje.routes');
const productoRoutes = require('../routes/producto.routes');
const proveedorRoutes = require('../routes/proveedor.routes');
const recompensaRoutes = require('../routes/recompensa.routes');
const reglaPuntosRoutes = require('../routes/reglaPuntos.routes');
const reservaRoutes = require('../routes/reserva.routes');
const rolRoutes = require('../routes/rol.routes');
const rolPermisoRoutes = require('../routes/rolPermiso.routes');
const servicioRoutes = require('../routes/servicio.routes');
const suscripcionClienteRoutes = require('../routes/suscripcionCliente.routes');
const tematicaRoutes = require('../routes/tematica.routes');
const tokenRecuperacionRoutes = require('../routes/tokenRecuperacion.routes');
const tokenRevocadoRoutes = require('../routes/tokenRevocado.routes');
const usuarioRoutes = require('../routes/usuario.routes');
const ventaRoutes = require('../routes/venta.routes');
const vinculoTelegramRoutes = require('../routes/vinculoTelegram.routes');

function crearAplicacion() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: config.origenesPermitidos,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept', 'Authorization'],
      exposedHeaders: ['Location'],
      maxAge: 86400
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(registrarPeticion);

  // C1: documentacion OpenAPI generada desde las rutas reales (npm run docs:api).
  const especificacion = require('../../docs/api/openapi.json');
  const swaggerUi = require('swagger-ui-express');
  app.get('/api/v1/openapi.json', (req, res) => res.json(especificacion));
  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(especificacion, { customSiteTitle: 'Discoteca API - Swagger' }));

  // ---------------------------------------------------------------- indice y salud (infraestructura)
  app.get('/api/v1', (req, res) => {
    res.json({
      ok: true,
      mensaje: 'API REST Discoteca. Estos son los recursos disponibles.',
      datos: { nombre: 'discoteca-api', version: '1.0.0', recursos: 58, documentacion: '/api/v1/docs', estadoSalud: '/api/v1/salud' }
    });
  });
  app.get(
    '/api/v1/salud',
    capturarAsync(async (req, res) => {
      await db.verificarConexion();
      res.json({
        ok: true,
        mensaje: 'La API y la base de datos estan operativas.',
        datos: { api: 'activa', baseDatos: db.estaConectada ? 'conectada' : 'desconectada', tiempoActivoSegundos: Math.floor(process.uptime()), marcaTiempo: ahoraISO() }
      });
    })
  );

  // ---------------------------------------------------------------- rutas: una por tabla (58)
  // Cada route declara sus URLs completas; envio va antes que campana por /campanas/metricas.
  app.use('/api/v1', accesoRoutes);
  app.use('/api/v1', adjuntoCompraRoutes);
  app.use('/api/v1', adjuntoEventoRoutes);
  app.use('/api/v1', adjuntoVipRoutes);
  app.use('/api/v1', agendaEmpleadoRoutes);
  app.use('/api/v1', agendaEventoRoutes);
  app.use('/api/v1', agendaEventoServicioRoutes);
  app.use('/api/v1', bitacoraRoutes);
  app.use('/api/v1', envioRoutes);
  app.use('/api/v1', campanaRoutes);
  app.use('/api/v1', categoriaClienteRoutes);
  app.use('/api/v1', categoriaEmpleadoRoutes);
  app.use('/api/v1', clienteRoutes);
  app.use('/api/v1', clienteVipRoutes);
  app.use('/api/v1', codigoQRRoutes);
  app.use('/api/v1', codigoVinculacionRoutes);
  app.use('/api/v1', compraRoutes);
  app.use('/api/v1', configAforoRoutes);
  app.use('/api/v1', configAlertasStockRoutes);
  app.use('/api/v1', configCumpleanosRoutes);
  app.use('/api/v1', configRecordatorioRoutes);
  app.use('/api/v1', detalleCompraRoutes);
  app.use('/api/v1', detallePedidoRoutes);
  app.use('/api/v1', detalleReservaRoutes);
  app.use('/api/v1', detalleVentaRoutes);
  app.use('/api/v1', documentoProveedorRoutes);
  app.use('/api/v1', empleadoRoutes);
  app.use('/api/v1', espacioRoutes);
  app.use('/api/v1', eventoRoutes);
  app.use('/api/v1', eventoServicioRoutes);
  app.use('/api/v1', fichaServicioRoutes);
  app.use('/api/v1', fichaTecnicaRoutes);
  app.use('/api/v1', ingresoRoutes);
  app.use('/api/v1', intentoFallidoRoutes);
  app.use('/api/v1', listaClienteRoutes);
  app.use('/api/v1', listaDestinatariosRoutes);
  app.use('/api/v1', movimientoInventarioRoutes);
  app.use('/api/v1', movimientoPuntosRoutes);
  app.use('/api/v1', nivelVipRoutes);
  app.use('/api/v1', notificacionEventoRoutes);
  app.use('/api/v1', pedidoRoutes);
  app.use('/api/v1', permisoRoutes);
  app.use('/api/v1', plantillaMensajeRoutes);
  app.use('/api/v1', productoRoutes);
  app.use('/api/v1', proveedorRoutes);
  app.use('/api/v1', recompensaRoutes);
  app.use('/api/v1', reglaPuntosRoutes);
  app.use('/api/v1', reservaRoutes);
  app.use('/api/v1', rolRoutes);
  app.use('/api/v1', rolPermisoRoutes);
  app.use('/api/v1', servicioRoutes);
  app.use('/api/v1', suscripcionClienteRoutes);
  app.use('/api/v1', tematicaRoutes);
  app.use('/api/v1', tokenRecuperacionRoutes);
  app.use('/api/v1', tokenRevocadoRoutes);
  app.use('/api/v1', usuarioRoutes);
  app.use('/api/v1', ventaRoutes);
  app.use('/api/v1', vinculoTelegramRoutes);

  app.get('/', (req, res) => {
    res.json({
      ok: true,
      mensaje: 'Bienvenido a discoteca-api. La documentacion de recursos esta en /api/v1',
      datos: { documentacion: '/api/v1', swagger: '/api/v1/docs', openapi: '/api/v1/openapi.json', estadoSalud: '/api/v1/salud' }
    });
  });

  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}

module.exports = { crearAplicacion };
