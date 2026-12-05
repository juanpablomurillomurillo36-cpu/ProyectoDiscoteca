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
const { rutaNoEncontrada, manejadorErrores } = require('../middleware/errorHandler');
const db = require('./database');
const { ahoraISO } = require('../utils/fechas');

// Rutas: una por tabla (58). Cada una se monta abajo con su propio app.use.
const ubicacionRoutes = require('../routes/ubicacion.routes');
const accesoRoutes = require('../routes/acceso.routes');
const adjuntoCompraRoutes = require('../routes/adjuntoCompra.routes');
const adjuntoEventoRoutes = require('../routes/adjuntoEvento.routes');
const adjuntoVipRoutes = require('../routes/adjuntoVip.routes');
const agendaEmpleadoRoutes = require('../routes/agendaEmpleado.routes');
const agendaEventoRoutes = require('../routes/agendaEvento.routes');
const agendaEventoServicioRoutes = require('../routes/agendaEventoServicio.routes');
const bitacoraRoutes = require('../routes/bitacora.routes');
const botTelegramRoutes = require('../routes/botTelegram.routes');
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
      datos: { nombre: 'discoteca-api', version: '1.1.0', recursos: 58, documentacion: '/api/v1/docs', estadoSalud: '/api/v1/salud' }
    });
  });
  app.get(
    '/api/v1/salud',
    async (req, res, next) => {
      try {
        await db.verificarConexion();
        res.json({
          ok: true,
          mensaje: 'La API y la base de datos estan operativas.',
          datos: { api: 'activa', baseDatos: db.estaConectada ? 'conectada' : 'desconectada', tiempoActivoSegundos: Math.floor(process.uptime()), marcaTiempo: ahoraISO() }
        });
      } catch (error) {
        return next(error);
      }
    }
  );

  // ---------------------------------------------------------------- rutas: una por tabla (58)
  // Cada route declara sus rutas relativas a su prefijo; envio va antes que campana por /campanas/metricas.
  app.use('/api/v1/ubicaciones', ubicacionRoutes);
  app.use('/api/v1/auth/accesos', accesoRoutes);
  app.use('/api/v1/compras', adjuntoCompraRoutes);
  app.use('/api/v1/eventos', adjuntoEventoRoutes);
  app.use('/api/v1/clientes-vip', adjuntoVipRoutes);
  app.use('/api/v1/agenda-empleados', agendaEmpleadoRoutes.agendaEmpleados);
  app.use('/api/v1/indicadores/programacion-servicios', agendaEmpleadoRoutes.indicadores);
  app.use('/api/v1/reportes/agenda-empleados', agendaEmpleadoRoutes.reportes);
  app.use('/api/v1/agenda-eventos', agendaEventoRoutes.agendaEventos);
  app.use('/api/v1/reportes/agenda-eventos', agendaEventoRoutes.reportes);
  app.use('/api/v1/agenda-eventos', agendaEventoServicioRoutes);
  app.use('/api/v1/usuarios', bitacoraRoutes);
  app.use('/api/v1/campanas', envioRoutes.campanas);
  app.use('/api/v1/telegram/envios', envioRoutes.telegram);
  app.use('/api/v1/telegram/bot', botTelegramRoutes);
  app.use('/api/v1/campanas', campanaRoutes);
  app.use('/api/v1/categorias-clientes', categoriaClienteRoutes);
  app.use('/api/v1/categorias-empleados', categoriaEmpleadoRoutes);
  app.use('/api/v1/auth', clienteRoutes.auth);
  app.use('/api/v1/clientes', clienteRoutes.clientes);
  app.use('/api/v1/indicadores/top-clientes', clienteRoutes.indicadores);
  app.use('/api/v1/reportes/clientes', clienteRoutes.reportes);
  app.use('/api/v1/clientes-vip', clienteVipRoutes.clientesVip);
  app.use('/api/v1/reportes/clientes-vip', clienteVipRoutes.reportes);
  app.use('/api/v1/clientes', codigoQRRoutes.clientes);
  app.use('/api/v1/qr', codigoQRRoutes.qr);
  app.use('/api/v1/telegram', codigoVinculacionRoutes);
  app.use('/api/v1/compras', compraRoutes.compras);
  app.use('/api/v1/reportes/compras', compraRoutes.reportes);
  app.use('/api/v1/configuracion/aforo', configAforoRoutes);
  app.use('/api/v1/configuracion/alertas-stock', configAlertasStockRoutes);
  app.use('/api/v1/configuracion/cumpleanos', configCumpleanosRoutes);
  app.use('/api/v1/configuracion/recordatorios-eventos', configRecordatorioRoutes);
  app.use('/api/v1/compras', detalleCompraRoutes);
  app.use('/api/v1/pedidos', detallePedidoRoutes);
  app.use('/api/v1/reservas', detalleReservaRoutes);
  app.use('/api/v1/ventas', detalleVentaRoutes);
  app.use('/api/v1/proveedores', documentoProveedorRoutes);
  app.use('/api/v1/empleados', empleadoRoutes.empleados);
  app.use('/api/v1/reportes/empleados', empleadoRoutes.reportes);
  app.use('/api/v1/espacios', espacioRoutes);
  app.use('/api/v1/clientes', eventoRoutes.clientes);
  app.use('/api/v1/eventos', eventoRoutes.eventos);
  app.use('/api/v1/cartelera', eventoRoutes.cartelera);
  app.use('/api/v1/indicadores/tematicos-vs-privadas', eventoRoutes.indicadores);
  app.use('/api/v1/reportes/eventos', eventoRoutes.reportes);
  app.use('/api/v1/clientes', eventoServicioRoutes);
  app.use('/api/v1/fichas-tecnicas', fichaServicioRoutes);
  app.use('/api/v1/fichas-tecnicas', fichaTecnicaRoutes.fichasTecnicas);
  app.use('/api/v1/reportes/fichas-tecnicas', fichaTecnicaRoutes.reportes);
  app.use('/api/v1/ingresos', ingresoRoutes.ingresos);
  app.use('/api/v1/reportes/ingresos', ingresoRoutes.reportes);
  app.use('/api/v1/ingresos/intentos-fallidos', intentoFallidoRoutes);
  app.use('/api/v1/listas', listaClienteRoutes);
  app.use('/api/v1/listas', listaDestinatariosRoutes);
  app.use('/api/v1/productos', movimientoInventarioRoutes);
  app.use('/api/v1/clientes', movimientoPuntosRoutes.clientes);
  app.use('/api/v1/puntos', movimientoPuntosRoutes.puntos);
  app.use('/api/v1/reportes/puntos', movimientoPuntosRoutes.reportes);
  app.use('/api/v1/niveles-vip', nivelVipRoutes);
  app.use('/api/v1/agenda-eventos', notificacionEventoRoutes);
  app.use('/api/v1/clientes', pedidoRoutes.clientes);
  app.use('/api/v1/pedidos', pedidoRoutes.pedidos);
  app.use('/api/v1/reportes/pedidos', pedidoRoutes.reportes);
  app.use('/api/v1/permisos', permisoRoutes);
  app.use('/api/v1/plantillas', plantillaMensajeRoutes);
  app.use('/api/v1/productos', productoRoutes.productos);
  app.use('/api/v1/reportes/inventario', productoRoutes.reportes);
  app.use('/api/v1/proveedores', proveedorRoutes.proveedores);
  app.use('/api/v1/reportes/proveedores', proveedorRoutes.reportes);
  app.use('/api/v1/puntos/recompensas', recompensaRoutes);
  app.use('/api/v1/puntos/reglas', reglaPuntosRoutes);
  app.use('/api/v1/clientes', reservaRoutes.clientes);
  app.use('/api/v1/reservas', reservaRoutes.reservas);
  app.use('/api/v1/reportes/reservas', reservaRoutes.reportes);
  app.use('/api/v1/roles', rolRoutes);
  app.use('/api/v1/roles', rolPermisoRoutes);
  app.use('/api/v1/servicios', servicioRoutes.servicios);
  app.use('/api/v1/indicadores/servicios-solicitados', servicioRoutes.indicadores);
  app.use('/api/v1/reportes/servicios', servicioRoutes.reportes);
  app.use('/api/v1/clientes', suscripcionClienteRoutes.clientes);
  app.use('/api/v1/suscripciones', suscripcionClienteRoutes.suscripciones);
  app.use('/api/v1/tematicas', tematicaRoutes.tematicas);
  app.use('/api/v1/indicadores/top-tematicas', tematicaRoutes.indicadores);
  app.use('/api/v1/auth', tokenRecuperacionRoutes);
  app.use('/api/v1/auth', tokenRevocadoRoutes);
  app.use('/api/v1/usuarios', usuarioRoutes.usuarios);
  app.use('/api/v1/auth', usuarioRoutes.auth);
  app.use('/api/v1/reportes/usuarios', usuarioRoutes.reportes);
  app.use('/api/v1/ventas', ventaRoutes.ventas);
  app.use('/api/v1/indicadores/ventas-mensuales', ventaRoutes.indicadores);
  app.use('/api/v1/reportes/ventas', ventaRoutes.reportes);
  app.use('/api/v1/telegram', vinculoTelegramRoutes);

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
