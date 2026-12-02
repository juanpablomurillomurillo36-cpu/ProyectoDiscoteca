/**
 * services/pedido.service.js
 * ---------------------------------------------------------------------
 * Pedidos (spec 016):
 *  HU-111 registrar (FR-001, FR-002)     HU-112 consultar (FR-003)
 *  HU-113 actualizar (FR-004, RN-32)     HU-114 estado (FR-005, FR-006, RN-31)
 *  HU-115 asociar cliente (FR-007)       HU-116 reporte (FR-008)
 *  HU-117..HU-119 pre-pedidos del cliente (FR-009..FR-011)
 * Al entregar se descuentan existencias con movimientoInventarioService.registrarMovimiento en
 * la misma transaccion (RNF-SAF-03, SC-002). marcarPagado() lo usa ventas (017).
 */

const db = require('../config/database');
const { Pedido } = require('../models/Pedido');
const { DetallePedido } = require('../models/DetallePedido');
const { Producto } = require('../models/Producto');
const { CodigoQR } = require('../models/CodigoQR');
const bitacora = require('./bitacora.service');
const configAlertasStockService = require('./configAlertasStock.service');
const movimientoInventarioService = require('./movimientoInventario.service');
const clienteService = require('./cliente.service');
const empleadoService = require('./empleado.service');
const servicioService = require('./servicio.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_PEDIDO: R, REGLAS_PRODUCTO, ROLES_SISTEMA, BITACORA } = require('../utils/constants');
const detallePedidoService = require('./detallePedido.service');

const COLUMNAS = `p.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente, c.email AS correo_cliente,
  CONCAT_WS(' ', e.primer_nombre, e.primer_apellido) AS nombre_empleado`;
const DESDE = 'pedidos p LEFT JOIN clientes c ON c.id_cliente = p.id_cliente LEFT JOIN empleados e ON e.id_empleado = p.id_empleado';

class PedidoService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_PEDIDOS, accion, entidad: BITACORA.ENTIDAD_PEDIDO, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #validarItems(e, items) {
    e.exigirLista('items', items, { minimo: 1, mensajeMinimo: MENSAJES.PEDIDO.SIN_ITEMS });
    if (!Array.isArray(items)) return;
    items.forEach((item, i) => {
      const tieneProducto = item?.idProducto !== undefined && item?.idProducto !== null;
      const tieneServicio = item?.idServicio !== undefined && item?.idServicio !== null;
      if (tieneProducto === tieneServicio) e.agregar(`items[${i}]`, MENSAJES.PEDIDO.ITEM_UNO);
      if (tieneProducto) e.exigirId(`items[${i}].idProducto`, item.idProducto);
      if (tieneServicio) e.exigirId(`items[${i}].idServicio`, item.idServicio);
      e.exigirEntero(`items[${i}].cantidad`, item?.cantidad, { minimo: 1, maximo: 200 });
    });
  }

  /**
   * FR-002: productos activos con existencia suficiente (precio del catalogo);
   * RN-32: productos con alcohol solo para clientes mayores de edad.
   */
  async #construirDetalles(conexion, items, cliente = null) {
    const detalles = [];
    for (const item of items) {
      if (item.idProducto !== undefined && item.idProducto !== null) {
        const [filas] = await conexion.execute('SELECT * FROM productos WHERE id_producto = ?', [Number(item.idProducto)]);
        if (filas.length === 0) {
          throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'items', mensaje: MENSAJES.PEDIDO.PRODUCTO_NO_EXISTE(item.idProducto) }]);
        }
        const producto = Producto.desdeFila(filas[0]);
        if (producto.estado === REGLAS_PRODUCTO.ESTADO.INACTIVO) throw AppError.reglaNegocio(MENSAJES.PEDIDO.PRODUCTO_NO_DISPONIBLE(producto.nombre));
        if (producto.existencia < Number(item.cantidad)) throw AppError.reglaNegocio(MENSAJES.PEDIDO.SIN_EXISTENCIA(producto.nombre, producto.existencia));
        if (producto.contieneAlcohol && cliente !== null && !cliente.esMayorDeEdad()) throw AppError.reglaNegocio(MENSAJES.PEDIDO.MENOR_ALCOHOL);
        detalles.push(new DetallePedido({ idProducto: producto.id, nombre: producto.nombre, contieneAlcohol: producto.contieneAlcohol, cantidad: item.cantidad, precioUnitario: producto.precioVenta }));
      } else {
        const servicio = await servicioService.verificarActivo(conexion, Number(item.idServicio), 'items');
        detalles.push(new DetallePedido({ idServicio: servicio.id, nombre: servicio.nombre, cantidad: item.cantidad, precioUnitario: servicio.precio }));
      }
    }
    return detalles;
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE p.id_pedido = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.PEDIDO.NO_EXISTE(id));
    return detallePedidoService.cargarEn(Pedido.desdeFila(filas[0]), conexion);
  }

  /** Guarda estado, fecha de entrega y fecha de actualizacion leidos del objeto Pedido. */
  async #guardarEstado(conexion, pedido) {
    const f = pedido.aFilaBaseDatos();
    await conexion.execute('UPDATE pedidos SET estado = ?, fecha_entrega = ?, fecha_actualizacion = ? WHERE id_pedido = ?', [
      f.estado,
      f.fecha_entrega,
      f.fecha_actualizacion,
      pedido.id
    ]);
  }

  async #clienteDe(conexion, idCliente) {
    return idCliente === null || idCliente === undefined ? null : clienteService.verificarActivo(conexion, Number(idCliente));
  }

  async #insertar(conexion, pedido, autor) {
    // FR-007: el pedido con cliente queda asociado desde su creacion.
    if (pedido.idCliente !== null) pedido.asociarCliente(pedido.idCliente);
    const f = pedido.aFilaBaseDatos();
    const columnas = Object.keys(f).filter((c) => c !== 'numero');
    const [r] = await conexion.execute(`INSERT INTO pedidos (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
    pedido.id = r.insertId;
    pedido.numero = Pedido.numeroPara(pedido.id);
    await conexion.execute('UPDATE pedidos SET numero = ? WHERE id_pedido = ?', [pedido.aFilaBaseDatos().numero, pedido.id]);
    await detallePedidoService.guardar(conexion, pedido.id, pedido.detalles);
    await this.#bitacora(conexion, autor, BITACORA.CREAR, pedido.id, null, pedido.aInstantanea());
  }

  async #notificarCliente(pedido) {
    if (!pedido.correoCliente) return;
    await notificador.enviar({
      para: [pedido.correoCliente],
      asunto: MENSAJES.PEDIDO.CORREO_ASUNTO(pedido.numero),
      texto: MENSAJES.PEDIDO.CORREO_TEXTO(pedido.nombreCliente, pedido.numero, pedido.total.toLocaleString('es-CO'))
    });
  }

  // ---------------------------------------------------------------- personal
  /** HU-111 · FR-001, FR-002 */
  async crear(datos, autor) {
    const ubicacion = formato.limpiarTexto(datos?.ubicacion);
    const e = new ColectorErrores();
    e.exigirTexto('ubicacion', ubicacion, { minimo: 2, maximo: 40 });
    e.exigirId('idEmpleado', datos?.idEmpleado);
    e.exigirId('idEspacio', datos?.idEspacio, { requerido: false });
    e.exigirId('idCliente', datos?.idCliente, { requerido: false });
    e.exigirValorDeLista('metodoPagoPrevisto', datos?.metodoPagoPrevisto, R.METODOS_PAGO);
    this.#validarItems(e, datos?.items);
    e.lanzarSiHay('No se pudo registrar el pedido porque hay datos invalidos.');
    const pedido = new Pedido({
      ubicacion,
      idEmpleado: datos.idEmpleado,
      idEspacio: datos.idEspacio ?? null,
      idCliente: datos.idCliente ?? null,
      metodoPagoPrevisto: datos.metodoPagoPrevisto,
      idUsuario: autor.id
    });
    await db.conTransaccion(async (conexion) => {
      await empleadoService.verificarActivo(conexion, Number(datos.idEmpleado));
      const cliente = await this.#clienteDe(conexion, datos.idCliente);
      pedido.asignarDetalles(await this.#construirDetalles(conexion, datos.items, cliente));
      await this.#insertar(conexion, pedido, autor);
    });
    return this.obtenerPorId(pedido.id);
  }

  /** HU-112 · FR-003: ?q (numero), ?estado, ?cliente, ?ubicacion, ?desde, ?hasta */
  async listar(filtros = {}, { soloCliente = null } = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    if (soloCliente !== null) filtro.agregar('p.id_cliente = ?', soloCliente);
    else filtro.siHay(filtros.cliente, 'p.id_cliente = ?', Number(filtros.cliente));
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar("(p.numero LIKE ? OR CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ?)", patronLike(texto.toUpperCase()), patronLike(texto));
    filtro.siHay(filtros.estado, 'p.estado = ?');
    const ubicacion = formato.limpiarTexto(filtros.ubicacion);
    filtro.siHay(ubicacion, 'p.ubicacion LIKE ?', patronLike(ubicacion));
    filtro.siHay(filtros.desde, 'DATE(p.fecha_hora) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(p.fecha_hora) <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: 'p.fecha_hora DESC, p.id_pedido DESC', query: filtros });
    const datos = [];
    for (const fila of pagina.filas) datos.push(await detallePedidoService.cargarEn(Pedido.desdeFila(fila)));
    return { ...pagina, datos, busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE p.id_pedido = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.PEDIDO.NO_EXISTE(id));
    return detallePedidoService.cargarEn(Pedido.desdeFila(fila));
  }

  /** HU-112 esc. 2: con la fecha y hora de cada cambio de estado. */
  async obtenerDetalle(id) {
    const pedido = await this.obtenerPorId(id);
    const historial = (await bitacora.listarPorEntidad(BITACORA.ENTIDAD_PEDIDO, id)).map((b) => {
      const j = b.toJSON();
      return { accion: j.accion, estadoAnterior: j.valorAnterior?.estado ?? null, estadoNuevo: j.valorNuevo?.estado ?? null, nota: j.valorNuevo?.nota ?? null, idUsuario: j.idUsuario, fecha: j.fechaHora };
    });
    return { ...pedido.toJSON(), historial };
  }

  /** HU-113 · FR-004 */
  async actualizar(id, datos, autor, { soloPendiente = false } = {}) {
    const campos = formato.soloCamposPermitidos(datos, ['ubicacion', 'idEspacio', 'metodoPagoPrevisto', 'items']);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['ubicacion', 'idEspacio', 'metodoPagoPrevisto', 'items']));
    if (typeof campos.ubicacion === 'string') campos.ubicacion = formato.limpiarTexto(campos.ubicacion);
    const e = new ColectorErrores();
    if (Object.hasOwn(campos, 'ubicacion')) e.exigirTexto('ubicacion', campos.ubicacion, { minimo: 2, maximo: 40 });
    if (Object.hasOwn(campos, 'idEspacio')) e.exigirId('idEspacio', campos.idEspacio, { requerido: false });
    if (Object.hasOwn(campos, 'metodoPagoPrevisto')) e.exigirValorDeLista('metodoPagoPrevisto', campos.metodoPagoPrevisto, R.METODOS_PAGO);
    if (Object.hasOwn(campos, 'items')) this.#validarItems(e, campos.items);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const pedido = await this.#obtenerParaEditar(conexion, id);
      if (soloPendiente && pedido.estado !== R.ESTADO.PENDIENTE) throw AppError.reglaNegocio(MENSAJES.PEDIDO.YA_NO_EDITABLE_CLIENTE);
      if (!pedido.esEditable()) throw AppError.reglaNegocio(MENSAJES.PEDIDO.NO_EDITABLE(pedido.estado));
      const anterior = pedido.aInstantanea();
      if (Object.hasOwn(campos, 'ubicacion')) pedido.ubicacion = campos.ubicacion;
      if (Object.hasOwn(campos, 'idEspacio')) pedido.idEspacio = campos.idEspacio;
      if (Object.hasOwn(campos, 'metodoPagoPrevisto')) pedido.metodoPagoPrevisto = campos.metodoPagoPrevisto;
      if (Object.hasOwn(campos, 'items')) {
        const cliente = await this.#clienteDe(conexion, pedido.idCliente);
        pedido.asignarDetalles(await this.#construirDetalles(conexion, campos.items, cliente));
        await detallePedidoService.guardar(conexion, id, pedido.detalles);
      }
      const f = pedido.aFilaBaseDatos();
      await conexion.execute('UPDATE pedidos SET ubicacion = ?, id_espacio = ?, metodo_pago_previsto = ?, total = ?, fecha_actualizacion = ? WHERE id_pedido = ?', [
        f.ubicacion,
        f.id_espacio,
        f.metodo_pago_previsto,
        f.total,
        fechas.ahoraMySQL(),
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, pedido.aInstantanea());
    });
    return this.obtenerDetalle(id);
  }

  /** HU-114 · FR-005, FR-006, RN-31 */
  async cambiarEstado(id, datos, autor) {
    const nota = typeof datos?.nota === 'string' ? formato.limpiarTexto(datos.nota) : datos?.nota;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.exigirTexto('nota', nota, { requerido: false, maximo: 200 });
    e.lanzarSiHay();
    if (datos.estado === R.ESTADO.PAGADO) throw AppError.reglaNegocio(MENSAJES.PEDIDO.PAGO_POR_VENTA);
    const alertas = await db.conTransaccion(async (conexion) => {
      const pedido = await this.#obtenerParaEditar(conexion, id);
      const anterior = pedido.estado;
      if (!pedido.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.PEDIDO.TRANSICION(anterior, datos.estado, pedido.estadosSiguientes()));
      if (datos.estado === R.ESTADO.CANCELADO && anterior === R.ESTADO.PREPARACION && !autor.tieneRol(ROLES_SISTEMA.ADMINISTRADOR)) {
        throw AppError.prohibido(MENSAJES.PEDIDO.SOLO_ADMIN_CANCELA);
      }
      const enAlerta = [];
      if (datos.estado === R.ESTADO.ENTREGADO) {
        for (const d of pedido.detalles.filter((x) => x.esProducto())) {
          const r = await movimientoInventarioService.registrarMovimiento(conexion, {
            idProducto: d.idProducto,
            tipo: REGLAS_PRODUCTO.MOVIMIENTO.PEDIDO,
            cantidad: -d.cantidad,
            motivo: `Pedido entregado ${pedido.numero}`,
            documentoRef: pedido.numero,
            idUsuario: autor.id
          });
          if (r.alcanzoMinimo) enAlerta.push(r.producto);
        }
      }
      pedido.cambiarEstado(datos.estado); // entregado -> registra la fecha de entrega
      pedido.marcarActualizado();
      await this.#guardarEstado(conexion, pedido);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: pedido.estado, nota: nota ?? null });
      return enAlerta;
    });
    await configAlertasStockService.notificarAlertas(alertas);
    return this.obtenerDetalle(id);
  }

  /** HU-115 · FR-007: por id o por QR. */
  async asociarCliente(id, datos, autor) {
    const e = new ColectorErrores();
    if (datos?.idCliente === undefined && datos?.token === undefined) e.agregar('idCliente', MENSAJES.INGRESO.IDENTIFICAR);
    e.exigirId('idCliente', datos?.idCliente, { requerido: false });
    e.exigirTexto('token', datos?.token, { requerido: false, maximo: 64 });
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      let idCliente = datos.idCliente;
      if (datos.token !== undefined) {
        const [filas] = await conexion.execute("SELECT * FROM codigos_qr WHERE token = ? AND estado = 'activo'", [String(datos.token).trim().toLowerCase()]);
        const qr = CodigoQR.desdeFila(filas[0]);
        if (qr === null) throw AppError.validacion(MENSAJES.INGRESO.QR_NO_VALIDO, [{ campo: 'token', mensaje: MENSAJES.INGRESO.QR_NO_VALIDO }]);
        idCliente = qr.idCliente;
      }
      const cliente = await clienteService.verificarActivo(conexion, Number(idCliente));
      const pedido = await this.#obtenerParaEditar(conexion, id);
      if (!pedido.esEditable() && pedido.estado !== R.ESTADO.ENTREGADO) throw AppError.reglaNegocio(MENSAJES.PEDIDO.NO_EDITABLE(pedido.estado));
      if (!cliente.esMayorDeEdad() && pedido.detalles.some((d) => d.contieneAlcohol())) throw AppError.reglaNegocio(MENSAJES.PEDIDO.MENOR_ALCOHOL);
      const clienteAnterior = pedido.idCliente;
      pedido.asociarCliente(cliente.id);
      pedido.marcarActualizado();
      const f = pedido.aFilaBaseDatos();
      await conexion.execute('UPDATE pedidos SET id_cliente = ?, fecha_asociacion_cliente = ?, fecha_actualizacion = ? WHERE id_pedido = ?', [
        f.id_cliente,
        f.fecha_asociacion_cliente,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ASOCIAR_CLIENTE, id, { idCliente: clienteAnterior }, { idCliente: pedido.idCliente });
    });
    return this.obtenerDetalle(id);
  }

  /** 017: el pedido entregado pasa a pagado al registrar su venta (misma transaccion). */
  async marcarPagado(conexion, id, autor, numeroVenta) {
    const pedido = await this.#obtenerParaEditar(conexion, id);
    if (!pedido.puedePasarA(R.ESTADO.PAGADO)) throw AppError.reglaNegocio(MENSAJES.PEDIDO.TRANSICION(pedido.estado, R.ESTADO.PAGADO, pedido.estadosSiguientes()));
    const anterior = pedido.estado;
    pedido.cambiarEstado(R.ESTADO.PAGADO);
    pedido.marcarActualizado();
    await this.#guardarEstado(conexion, pedido);
    await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: pedido.estado, nota: `Venta ${numeroVenta}` });
    return pedido;
  }

  /** 017: lectura bloqueada del pedido con sus items. */
  async obtenerBloqueado(conexion, id) {
    return this.#obtenerParaEditar(conexion, id);
  }

  /** Caso limite: si se cancela la reserva, sus pre-pedidos abiertos se cancelan (lo llama la 013). */
  async cancelarPorReserva(conexion, idReserva, autor) {
    const [filas] = await conexion.execute("SELECT id_pedido FROM pedidos WHERE id_reserva = ? AND estado IN ('pendiente_confirmacion', 'en_preparacion') FOR UPDATE", [idReserva]);
    for (const { id_pedido: idPedido } of filas) {
      const pedido = await this.#obtenerParaEditar(conexion, idPedido);
      const anterior = pedido.estado;
      pedido.cambiarEstado(R.ESTADO.CANCELADO);
      pedido.marcarActualizado();
      await this.#guardarEstado(conexion, pedido);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, idPedido, { estado: anterior }, { estado: pedido.estado, nota: 'Reserva cancelada' });
    }
    return filas.length;
  }

  /** HU-116 · FR-008 */
  /** HU-121 (017): cobrar un pedido entregado genera su venta (venta.service la registra). */
  async cobrar(idPedido, datos, autor) {
    // Carga perezosa: venta.service depende de este service.
    return require('./venta.service').cobrarPedido(idPedido, datos, autor);
  }

  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.exigirId('producto', filtros.producto, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(p.fecha_hora) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(p.fecha_hora) <= ?');
    filtro.siHay(filtros.estado, 'p.estado = ?');
    filtro.siHay(filtros.cliente, 'p.id_cliente = ?', Number(filtros.cliente));
    filtro.siHay(filtros.producto, 'EXISTS (SELECT 1 FROM detalle_pedido x WHERE x.id_pedido = p.id_pedido AND x.id_producto = ?)', Number(filtros.producto));
    const y = filtro.where ? 'AND' : 'WHERE';
    const porEstado = await db.ejecutar(`SELECT p.estado, COUNT(*) AS n FROM pedidos p ${filtro.where} GROUP BY p.estado`, filtro.parametros);
    const [vendido] = await db.ejecutar(`SELECT COALESCE(SUM(p.total), 0) AS total FROM pedidos p ${filtro.where} ${y} p.estado IN ('entregado', 'pagado')`, filtro.parametros);
    const [tiempo] = await db.ejecutar(
      `SELECT AVG(TIMESTAMPDIFF(MINUTE, p.fecha_hora, p.fecha_entrega)) AS minutos FROM pedidos p ${filtro.where} ${y} p.fecha_entrega IS NOT NULL`,
      filtro.parametros
    );
    const masPedidos = await db.ejecutar(
      `SELECT d.id_producto, pr.nombre, SUM(d.cantidad) AS cantidad FROM detalle_pedido d INNER JOIN pedidos p ON p.id_pedido = d.id_pedido
       INNER JOIN productos pr ON pr.id_producto = d.id_producto ${filtro.where} ${y} p.estado <> 'cancelado'
       GROUP BY d.id_producto, pr.nombre ORDER BY cantidad DESC LIMIT 10`,
      filtro.parametros
    );
    return {
      totalPedidos: porEstado.reduce((s, f) => s + Number(f.n), 0),
      porEstado: Object.fromEntries(R.ESTADOS.map((est) => [est, Number(porEstado.find((f) => f.estado === est)?.n ?? 0)])),
      totalVendido: Number(vendido.total),
      productosMasPedidos: masPedidos.map((f) => ({ idProducto: f.id_producto, producto: f.nombre, cantidad: Number(f.cantidad) })),
      tiempoPromedioEntregaMinutos: tiempo.minutos === null ? null : Math.round(Number(tiempo.minutos) * 10) / 10
    };
  }

  // ---------------------------------------------------------------- cliente (HU-117..HU-119)
  async #clienteDelUsuario(usuario) {
    const fila = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    return fila.id_cliente;
  }

  /** HU-117 · FR-009: solo con una reserva propia confirmada. */
  async prePedido(usuario, datos) {
    const e = new ColectorErrores();
    e.exigirId('idReserva', datos?.idReserva);
    e.exigirValorDeLista('metodoPagoPrevisto', datos?.metodoPagoPrevisto, R.METODOS_PAGO);
    this.#validarItems(e, datos?.items);
    e.lanzarSiHay('No se pudo registrar el pedido porque hay datos invalidos.');
    const idCliente = await this.#clienteDelUsuario(usuario);
    const pedido = await db.conTransaccion(async (conexion) => {
      const [res] = await conexion.execute(
        "SELECT r.*, e.nombre AS nombre_espacio FROM reservas r LEFT JOIN espacios e ON e.id_espacio = r.id_espacio WHERE r.id_reserva = ? AND r.id_cliente = ? AND r.estado = 'confirmada' FOR SHARE",
        [Number(datos.idReserva), idCliente]
      );
      if (res.length === 0) throw AppError.reglaNegocio(MENSAJES.PEDIDO.SIN_RESERVA);
      const cliente = await clienteService.verificarActivo(conexion, idCliente);
      const nuevo = new Pedido({
        idCliente,
        idReserva: res[0].id_reserva,
        idEspacio: res[0].id_espacio,
        ubicacion: res[0].nombre_espacio ?? 'Reserva',
        metodoPagoPrevisto: datos.metodoPagoPrevisto,
        origen: R.ORIGEN.CLIENTE,
        idUsuario: usuario.id
      });
      nuevo.asignarDetalles(await this.#construirDetalles(conexion, datos.items, cliente));
      await this.#insertar(conexion, nuevo, usuario);
      return nuevo;
    });
    const detalle = await this.obtenerPorId(pedido.id);
    await this.#notificarCliente(detalle);
    return this.obtenerDetalle(pedido.id);
  }

  /** HU-118 · FR-010 */
  async misPedidos(usuario, filtros = {}) {
    return this.listar(filtros, { soloCliente: await this.#clienteDelUsuario(usuario) });
  }

  /** HU-119 · FR-011: solo en pendiente de confirmacion. */
  async modificarMio(usuario, id, datos) {
    const idCliente = await this.#clienteDelUsuario(usuario);
    const pedido = await this.obtenerPorId(id);
    if (pedido.idCliente !== idCliente) throw AppError.prohibido(MENSAJES.PEDIDO.AJENO);
    const permitidos = formato.soloCamposPermitidos(datos, ['items', 'metodoPagoPrevisto']);
    await this.actualizar(id, permitidos, usuario, { soloPendiente: true });
    const actualizado = await this.obtenerPorId(id);
    await this.#notificarCliente(actualizado);
    return this.obtenerDetalle(id);
  }

  async miPedido(usuario, id) {
    const idCliente = await this.#clienteDelUsuario(usuario);
    const pedido = await this.obtenerPorId(id);
    if (pedido.idCliente !== idCliente) throw AppError.prohibido(MENSAJES.PEDIDO.AJENO);
    return this.obtenerDetalle(id);
  }
}

module.exports = new PedidoService();
