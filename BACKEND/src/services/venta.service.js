/**
 * services/venta.service.js
 * ---------------------------------------------------------------------
 * Ventas (spec 017):
 *  HU-120 registrar (FR-001..FR-003)   HU-121 cobrar pedido (FR-004, FR-005)
 *  HU-122 consultar (FR-006)           HU-123 estado / anulacion (FR-007, FR-008)
 *  HU-124 comprobante JSON (FR-009, FR-010)   HU-125 reporte (FR-011)
 * RN-33: el servidor calcula todo; precios con impuestos incluidos (FR-012: impuesto 0,
 * comprobante interno sin DIAN). RN-34: existencias y puntos en la misma transaccion;
 * los puntos los calcula la 019 suscribiendose a suscribirPago / suscribirAnulacion.
 *
 * Indicador de desempeno (spec 020)
 */

const db = require('../config/database');
const { Venta } = require('../models/Venta');
const { DetalleVenta } = require('../models/DetalleVenta');
const { Producto } = require('../models/Producto');
const { CodigoQR } = require('../models/CodigoQR');
const bitacora = require('./bitacora.service');
const configAlertasStockService = require('./configAlertasStock.service');
const movimientoInventarioService = require('./movimientoInventario.service');
const clienteService = require('./cliente.service');
const servicioService = require('./servicio.service');
const clienteVipService = require('./clienteVip.service');
const pedidoService = require('./pedido.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_VENTA: R, REGLAS_PEDIDO, REGLAS_PRODUCTO, PERIODOS_SQL, EMPRESA, ROLES_SISTEMA, BITACORA } = require('../utils/constants');
const fechas = require('../utils/fechas');
const { rangoIndicador, MESES } = require('../utils/indicadores');
const detalleVentaService = require('./detalleVenta.service');

const COLUMNAS = `v.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente, c.email AS correo_cliente`;
const DESDE = 'ventas v LEFT JOIN clientes c ON c.id_cliente = v.id_cliente';

class VentaService {
  #suscriptoresPago = [];

  #suscriptoresAnulacion = [];

  #ordenes = {
    fecha: 'v.fecha_venta ASC, v.id_venta ASC',
    '-fecha': 'v.fecha_venta DESC, v.id_venta DESC',
    total: 'v.total ASC, v.id_venta ASC',
    '-total': 'v.total DESC, v.id_venta DESC',
    numero: 'v.id_venta ASC',
    '-numero': 'v.id_venta DESC'
  };

  // ---------------------------------------------------------------- ganchos (019)
  /** fn(conexion, { venta, autor }) -> puntos otorgados (numero) o nada. */
  suscribirPago(funcion) {
    this.#suscriptoresPago.push(funcion);
  }

  /** fn(conexion, { venta, autor }) al anular una venta pagada. */
  suscribirAnulacion(funcion) {
    this.#suscriptoresAnulacion.push(funcion);
  }

  async #alPagar(conexion, venta, autor) {
    let puntos = 0;
    for (const funcion of this.#suscriptoresPago) puntos += Number((await funcion(conexion, { venta, autor })) ?? 0);
    return puntos;
  }

  async #alAnular(conexion, venta, autor) {
    for (const funcion of this.#suscriptoresAnulacion) await funcion(conexion, { venta, autor });
  }

  // ---------------------------------------------------------------- privados
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_VENTAS, accion, entidad: BITACORA.ENTIDAD_VENTA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #validarItems(e, items) {
    e.exigirLista('items', items, { minimo: 1, mensajeMinimo: MENSAJES.VENTA.SIN_ITEMS });
    if (!Array.isArray(items)) return;
    items.forEach((item, i) => {
      const tieneProducto = item?.idProducto !== undefined && item?.idProducto !== null;
      const tieneServicio = item?.idServicio !== undefined && item?.idServicio !== null;
      if (tieneProducto === tieneServicio) e.agregar(`items[${i}]`, MENSAJES.PEDIDO.ITEM_UNO);
      if (tieneProducto) e.exigirId(`items[${i}].idProducto`, item.idProducto);
      if (tieneServicio) e.exigirId(`items[${i}].idServicio`, item.idServicio);
      e.exigirEntero(`items[${i}].cantidad`, item?.cantidad, { minimo: 1, maximo: 500 });
      e.exigirNumero(`items[${i}].descuento`, item?.descuento, { requerido: false, minimo: 0 });
    });
  }

  /** FR-001: precio del catalogo; RN-32 alcohol solo a mayores; existencia suficiente si se descuenta ya. */
  async #construirDetalles(conexion, items, cliente, { verificarExistencia }) {
    const detalles = [];
    for (const item of items) {
      if (item.idProducto !== undefined && item.idProducto !== null) {
        const [filas] = await conexion.execute('SELECT * FROM productos WHERE id_producto = ?', [Number(item.idProducto)]);
        if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'items', mensaje: MENSAJES.PEDIDO.PRODUCTO_NO_EXISTE(item.idProducto) }]);
        const producto = Producto.desdeFila(filas[0]);
        if (producto.estado === REGLAS_PRODUCTO.ESTADO.INACTIVO) throw AppError.reglaNegocio(MENSAJES.PEDIDO.PRODUCTO_NO_DISPONIBLE(producto.nombre));
        if (verificarExistencia && producto.existencia < Number(item.cantidad)) throw AppError.reglaNegocio(MENSAJES.PEDIDO.SIN_EXISTENCIA(producto.nombre, producto.existencia));
        if (producto.contieneAlcohol && cliente !== null && !cliente.esMayorDeEdad()) throw AppError.reglaNegocio(MENSAJES.PEDIDO.MENOR_ALCOHOL);
        detalles.push(new DetalleVenta({ idProducto: producto.id, nombre: producto.nombre, contieneAlcohol: producto.contieneAlcohol, cantidad: item.cantidad, precioUnitario: producto.precioVenta }));
      } else {
        const servicio = await servicioService.verificarActivo(conexion, Number(item.idServicio), 'items');
        detalles.push(new DetalleVenta({ idServicio: servicio.id, nombre: servicio.nombre, cantidad: item.cantidad, precioUnitario: servicio.precio }));
      }
    }
    return detalles;
  }

  /** FR-002: descuento VIP de consumo + descuento manual por linea. */
  async #aplicarDescuentos(conexion, detalles, idCliente, manuales = []) {
    const beneficios = idCliente === null ? { descuentoConsumo: 0 } : await clienteVipService.beneficiosDe(idCliente, conexion);
    detalles.forEach((d, i) => {
      d.aplicarDescuento(beneficios.descuentoConsumo ?? 0, manuales[i] ?? 0);
      if (d.descuento > d.subtotal) {
        throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: `items[${i}].descuento`, mensaje: MENSAJES.VENTA.DESCUENTO_MAYOR }]);
      }
    });
  }

  async #resolverCliente(conexion, datos) {
    let idCliente = datos?.idCliente ?? null;
    if (datos?.token !== undefined && datos?.token !== null) {
      const [filas] = await conexion.execute("SELECT * FROM codigos_qr WHERE token = ? AND estado = 'activo'", [String(datos.token).trim().toLowerCase()]);
      const qr = CodigoQR.desdeFila(filas[0]);
      if (qr === null) throw AppError.validacion(MENSAJES.INGRESO.QR_NO_VALIDO, [{ campo: 'token', mensaje: MENSAJES.INGRESO.QR_NO_VALIDO }]);
      idCliente = qr.idCliente;
    }
    return idCliente === null ? null : clienteService.verificarActivo(conexion, Number(idCliente));
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE v.id_venta = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.VENTA.NO_EXISTE(id));
    return detalleVentaService.cargarEn(Venta.desdeFila(filas[0]), conexion);
  }

  async #insertar(conexion, venta, autor) {
    const f = venta.aFilaBaseDatos();
    const columnas = Object.keys(f).filter((c) => c !== 'comprobante_no');
    const [r] = await conexion.execute(`INSERT INTO ventas (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
    venta.id = r.insertId;
    venta.numeroComprobante = Venta.numeroPara(venta.id);
    await conexion.execute('UPDATE ventas SET comprobante_no = ? WHERE id_venta = ?', [venta.aFilaBaseDatos().comprobante_no, venta.id]);
    await detalleVentaService.guardar(conexion, venta.id, venta.detalles);
  }

  /** RN-34: descuenta (signo -1) o devuelve (signo +1) las existencias de los productos. */
  async #moverExistencias(conexion, venta, autor, signo) {
    const enAlerta = [];
    for (const d of venta.detalles.filter((x) => x.esProducto())) {
      const r = await movimientoInventarioService.registrarMovimiento(conexion, {
        idProducto: d.idProducto,
        tipo: signo < 0 ? REGLAS_PRODUCTO.MOVIMIENTO.VENTA : REGLAS_PRODUCTO.MOVIMIENTO.ANULACION,
        cantidad: signo * d.cantidad,
        motivo: signo < 0 ? `Venta ${venta.numeroComprobante}` : `Anulacion de la venta ${venta.numeroComprobante}`,
        documentoRef: venta.numeroComprobante,
        idUsuario: autor.id
      });
      if (r.alcanzoMinimo) enAlerta.push(r.producto);
    }
    venta.existenciasDescontadas = signo < 0;
    return enAlerta;
  }

  /** FR-003: al quedar pagada descuenta existencias (si aun no) y otorga puntos. */
  async #completarPago(conexion, venta, autor) {
    const alertas = venta.existenciasDescontadas ? [] : await this.#moverExistencias(conexion, venta, autor, -1);
    venta.puntosOtorgados = await this.#alPagar(conexion, venta, autor);
    venta.existenciasDescontadas = true;
    const f = venta.aFilaBaseDatos();
    await conexion.execute('UPDATE ventas SET existencias_descontadas = ?, puntos = ? WHERE id_venta = ?', [f.existencias_descontadas, f.puntos, venta.id]);
    return alertas;
  }

  // ---------------------------------------------------------------- HU-120
  /** HU-120 · FR-001..FR-003 */
  async crear(datos, autor) {
    const estado = datos?.estado ?? R.ESTADO.PAGADA;
    const e = new ColectorErrores();
    e.exigirValorDeLista('metodoPago', datos?.metodoPago, R.METODOS_PAGO);
    e.exigirValorDeLista('estado', estado, [R.ESTADO.PENDIENTE, R.ESTADO.PAGADA]);
    e.exigirId('idCliente', datos?.idCliente, { requerido: false });
    e.exigirTexto('token', datos?.token, { requerido: false, maximo: 64 });
    this.#validarItems(e, datos?.items);
    e.lanzarSiHay('No se pudo registrar la venta porque hay datos invalidos.');
    const { venta, alertas } = await db.conTransaccion(async (conexion) => {
      const cliente = await this.#resolverCliente(conexion, datos);
      const detalles = await this.#construirDetalles(conexion, datos.items, cliente, { verificarExistencia: estado === R.ESTADO.PAGADA });
      await this.#aplicarDescuentos(conexion, detalles, cliente?.id ?? null, datos.items.map((i) => Number(i.descuento ?? 0)));
      const nueva = new Venta({ idCliente: cliente?.id ?? null, idUsuario: autor.id, metodoPago: datos.metodoPago, estado }).asignarDetalles(detalles);
      if (nueva.total <= 0) throw AppError.validacion(MENSAJES.VENTA.TOTAL_CERO, [{ campo: 'items', mensaje: MENSAJES.VENTA.TOTAL_CERO }]);
      await this.#insertar(conexion, nueva, autor);
      const enAlerta = nueva.estaPagada() ? await this.#completarPago(conexion, nueva, autor) : [];
      await this.#bitacora(conexion, autor, BITACORA.CREAR, nueva.id, null, nueva.aInstantanea());
      return { venta: nueva, alertas: enAlerta };
    });
    await configAlertasStockService.notificarAlertas(alertas);
    return this.obtenerDetalle(venta.id);
  }

  // ---------------------------------------------------------------- HU-121
  /** FR-005: compara el consumo minimo del espacio reservado con lo pagado por la reserva. */
  async #advertenciaConsumoMinimo(conexion, idReserva) {
    if (idReserva === null || idReserva === undefined) return null;
    const [filas] = await conexion.execute(
      `SELECT e.consumo_minimo,
              (SELECT COALESCE(SUM(v.total), 0) FROM ventas v INNER JOIN pedidos p ON p.id_pedido = v.id_pedido WHERE p.id_reserva = r.id_reserva AND v.estado = 'pagada') AS consumido
       FROM reservas r LEFT JOIN espacios e ON e.id_espacio = r.id_espacio WHERE r.id_reserva = ?`,
      [idReserva]
    );
    const minimo = Number(filas[0]?.consumo_minimo ?? 0);
    const consumido = Number(filas[0]?.consumido ?? 0);
    if (minimo <= 0 || consumido >= minimo) return null;
    const diferencia = Math.round((minimo - consumido) * 100) / 100;
    return { minimo, consumido, diferencia, mensaje: MENSAJES.VENTA.CONSUMO_MINIMO(minimo.toLocaleString('es-CO'), consumido.toLocaleString('es-CO'), diferencia.toLocaleString('es-CO')) };
  }

  /** HU-121 · FR-004, FR-005: venta pagada a partir de un pedido entregado. */
  async cobrarPedido(idPedido, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('metodoPago', datos?.metodoPago, R.METODOS_PAGO);
    e.lanzarSiHay();
    const { venta, advertencia } = await db.conTransaccion(async (conexion) => {
      const pedido = await pedidoService.obtenerBloqueado(conexion, idPedido);
      if (pedido.estado !== REGLAS_PEDIDO.ESTADO.ENTREGADO) throw AppError.reglaNegocio(MENSAJES.VENTA.PEDIDO_NO_ENTREGADO(pedido.estado));
      const detalles = pedido.detalles.map(
        (d) => new DetalleVenta({ idProducto: d.idProducto, idServicio: d.idServicio, nombre: d.nombre, cantidad: d.cantidad, precioUnitario: d.precioUnitario })
      );
      await this.#aplicarDescuentos(conexion, detalles, pedido.idCliente);
      // RN-34: las existencias ya salieron al entregar el pedido.
      const nueva = new Venta({ idCliente: pedido.idCliente, idPedido: pedido.id, idUsuario: autor.id, metodoPago: datos.metodoPago, estado: R.ESTADO.PAGADA, existenciasDescontadas: true }).asignarDetalles(
        detalles
      );
      await this.#insertar(conexion, nueva, autor);
      await this.#completarPago(conexion, nueva, autor);
      await pedidoService.marcarPagado(conexion, pedido.id, autor, nueva.numeroComprobante);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, nueva.id, null, { ...nueva.aInstantanea(), pedido: pedido.numero });
      return { venta: nueva, advertencia: await this.#advertenciaConsumoMinimo(conexion, pedido.idReserva) };
    });
    return { venta: await this.obtenerDetalle(venta.id), advertencia };
  }

  // ---------------------------------------------------------------- HU-122
  /** HU-122 · FR-006: ?q (numero o cliente), ?desde, ?hasta, ?cliente, ?producto, ?estado, ?metodo, ?sort */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? '-fecha';
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirValorDeLista('metodo', filtros.metodo, R.METODOS_PAGO, { requerido: false });
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.exigirId('producto', filtros.producto, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar("(v.comprobante_no LIKE ? OR CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ?)", patronLike(texto.toUpperCase()), patronLike(texto));
    filtro.siHay(filtros.estado, 'v.estado = ?');
    filtro.siHay(filtros.metodo, 'v.metodo_pago = ?');
    filtro.siHay(filtros.cliente, 'v.id_cliente = ?', Number(filtros.cliente));
    filtro.siHay(filtros.producto, 'EXISTS (SELECT 1 FROM detalle_ventas x WHERE x.id_venta = v.id_venta AND x.id_producto = ?)', Number(filtros.producto));
    filtro.siHay(filtros.desde, 'DATE(v.fecha_venta) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(v.fecha_venta) <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    const datos = [];
    for (const fila of pagina.filas) datos.push(await detalleVentaService.cargarEn(Venta.desdeFila(fila)));
    return { ...pagina, datos, busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE v.id_venta = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.VENTA.NO_EXISTE(id));
    return detalleVentaService.cargarEn(Venta.desdeFila(fila));
  }

  /** HU-122 esc. 2 / HU-123: detalle con historial de cambios de estado. */
  async obtenerDetalle(id) {
    const venta = await this.obtenerPorId(id);
    const historial = (await bitacora.listarPorEntidad(BITACORA.ENTIDAD_VENTA, id)).map((b) => {
      const j = b.toJSON();
      return { accion: j.accion, estadoAnterior: j.valorAnterior?.estado ?? null, estadoNuevo: j.valorNuevo?.estado ?? null, motivo: j.valorNuevo?.motivo ?? null, idUsuario: j.idUsuario, fecha: j.fechaHora };
    });
    return { ...venta.toJSON(), historial };
  }

  // ---------------------------------------------------------------- HU-123
  /** HU-123 · FR-007, FR-008, RN-34, RN-35 */
  async cambiarEstado(id, datos, autor) {
    const motivo = typeof datos?.motivo === 'string' ? formato.limpiarTexto(datos.motivo) : datos?.motivo;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.exigirTexto('motivo', motivo, { requerido: false, minimo: 3, maximo: 200 });
    if (datos?.estado === R.ESTADO.ANULADA && (motivo === null || motivo === undefined)) e.agregar('motivo', MENSAJES.VENTA.MOTIVO_REQUERIDO);
    e.lanzarSiHay();
    const alertas = await db.conTransaccion(async (conexion) => {
      const venta = await this.#obtenerParaEditar(conexion, id);
      const anterior = venta.estado;
      if (!venta.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.VENTA.TRANSICION(anterior, datos.estado, venta.estadosSiguientes()));
      if (datos.estado === R.ESTADO.ANULADA && anterior === R.ESTADO.PAGADA && !autor.tieneRol(ROLES_SISTEMA.ADMINISTRADOR)) throw AppError.prohibido(MENSAJES.VENTA.SOLO_ADMIN_ANULA);
      let enAlerta = [];
      venta.cambiarEstado(datos.estado, motivo ?? null);
      if (datos.estado === R.ESTADO.PAGADA) {
        enAlerta = await this.#completarPago(conexion, venta, autor);
      } else if (anterior === R.ESTADO.PAGADA) {
        if (venta.existenciasDescontadas) await this.#moverExistencias(conexion, venta, autor, +1);
        await this.#alAnular(conexion, venta, autor);
        venta.existenciasDescontadas = false;
      }
      venta.marcarActualizado();
      const f = venta.aFilaBaseDatos();
      await conexion.execute('UPDATE ventas SET estado = ?, motivo_anulacion = ?, existencias_descontadas = ?, fecha_actualizacion = ? WHERE id_venta = ?', [
        f.estado,
        f.motivo_anulacion,
        f.existencias_descontadas,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, datos.estado === R.ESTADO.ANULADA ? BITACORA.ANULAR : BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: venta.estado, motivo: motivo ?? null });
      return enAlerta;
    });
    await configAlertasStockService.notificarAlertas(alertas);
    return this.obtenerDetalle(id);
  }

  // ---------------------------------------------------------------- HU-124
  /** FR-006 de la 019: saldo de puntos del cliente para el comprobante (sin depender de movimientoPuntos.service). */
  async #saldoPuntos(venta) {
    if (venta.idCliente === null) return null;
    const fila = await db.obtenerUno('SELECT COALESCE(puntos_acumulados, 0) AS saldo FROM clientes WHERE id_cliente = ?', [venta.idCliente]);
    return fila === null ? null : Number(fila.saldo);
  }

  #armarComprobante(venta, saldoPuntos = null) {
    if (!venta.estaPagada()) throw AppError.reglaNegocio(MENSAJES.VENTA.SOLO_PAGADAS);
    const j = venta.toJSON();
    return {
      empresa: { ...EMPRESA },
      numeroComprobante: j.numeroComprobante,
      fechaHora: j.fechaHora,
      cliente: j.cliente,
      metodoPago: j.metodoPago,
      items: j.items.map((i) => ({ descripcion: i.nombre, cantidad: i.cantidad, precioUnitario: i.precioUnitario, descuento: i.descuento, total: i.total })),
      subtotal: j.subtotal,
      descuento: j.descuento,
      impuesto: j.impuesto,
      total: j.total,
      puntosOtorgados: j.puntosOtorgados,
      saldoPuntos,
      nota: R.NOTA_IMPUESTOS
    };
  }

  /** HU-124 · FR-009 (JSON; la impresion queda para el frontend). */
  async comprobante(id) {
    const venta = await this.obtenerPorId(id);
    return this.#armarComprobante(venta, await this.#saldoPuntos(venta));
  }

  /** HU-124 · FR-009: varias ventas a la vez. */
  async comprobantes(datos) {
    const e = new ColectorErrores();
    e.exigirListaIds('ids', datos?.ids);
    e.lanzarSiHay();
    const ids = [...new Set(datos.ids.map(Number))];
    const resultado = [];
    for (const id of ids) {
      const venta = await this.obtenerPorId(id);
      resultado.push(this.#armarComprobante(venta, await this.#saldoPuntos(venta)));
    }
    return resultado;
  }

  /** HU-124 · FR-010: por el canal de notificaciones (018) al cliente. */
  async enviarComprobante(id, autor) {
    const venta = await this.obtenerPorId(id);
    const comprobante = this.#armarComprobante(venta, await this.#saldoPuntos(venta));
    if (!venta.correoCliente) throw AppError.reglaNegocio(MENSAJES.VENTA.SIN_CORREO);
    const lineas = comprobante.items.map((i) => `- ${i.cantidad} x ${i.descripcion}: $ ${i.total.toLocaleString('es-CO')}`);
    await notificador.enviar({
      para: [venta.correoCliente],
      asunto: `${EMPRESA.nombre} - Comprobante ${comprobante.numeroComprobante}`,
      texto: [`Comprobante ${comprobante.numeroComprobante} (${comprobante.fechaHora})`, ...lineas, `Total: $ ${comprobante.total.toLocaleString('es-CO')}`, comprobante.puntosOtorgados ? `Puntos: +${comprobante.puntosOtorgados} (saldo ${comprobante.saldoPuntos})` : null, comprobante.nota].filter(Boolean).join('\n')
    });
    await db.conTransaccion((conexion) => this.#bitacora(conexion, autor, BITACORA.ENVIAR_COMPROBANTE, id, null, { comprobante: comprobante.numeroComprobante, para: venta.correoCliente }));
    return { numeroComprobante: comprobante.numeroComprobante, enviadoA: venta.correoCliente };
  }

  // ---------------------------------------------------------------- HU-125
  /** HU-125 · FR-011: solo ventas pagadas; ?periodo&desde&hasta&cliente&producto&metodo */
  async reporte(filtros = {}) {
    const periodo = filtros.periodo ?? 'diario';
    const e = new ColectorErrores();
    e.exigirValorDeLista('periodo', periodo, Object.keys(PERIODOS_SQL));
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.exigirId('producto', filtros.producto, { requerido: false });
    e.exigirValorDeLista('metodo', filtros.metodo, R.METODOS_PAGO, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.agregar('v.estado = ?', R.ESTADO.PAGADA);
    filtro.siHay(filtros.desde, 'DATE(v.fecha_venta) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(v.fecha_venta) <= ?');
    filtro.siHay(filtros.cliente, 'v.id_cliente = ?', Number(filtros.cliente));
    filtro.siHay(filtros.metodo, 'v.metodo_pago = ?');
    filtro.siHay(filtros.producto, 'EXISTS (SELECT 1 FROM detalle_ventas x WHERE x.id_venta = v.id_venta AND x.id_producto = ?)', Number(filtros.producto));
    const [resumen] = await db.ejecutar(`SELECT COUNT(*) AS n, COALESCE(SUM(v.total), 0) AS total, COALESCE(SUM(v.descuento), 0) AS descuentos FROM ventas v ${filtro.where}`, filtro.parametros);
    const grupo = PERIODOS_SQL[periodo]('v.fecha_venta');
    const porPeriodo = await db.ejecutar(`SELECT ${grupo} AS periodo, COUNT(*) AS ventas, SUM(v.total) AS total FROM ventas v ${filtro.where} GROUP BY periodo ORDER BY periodo`, filtro.parametros);
    const porMetodo = await db.ejecutar(`SELECT v.metodo_pago, COUNT(*) AS ventas, SUM(v.total) AS total FROM ventas v ${filtro.where} GROUP BY v.metodo_pago`, filtro.parametros);
    const masVendidos = await db.ejecutar(
      `SELECT d.id_producto, pr.nombre, SUM(d.cantidad) AS cantidad, SUM(d.subtotal - d.descuento) AS total
       FROM detalle_ventas d INNER JOIN ventas v ON v.id_venta = d.id_venta INNER JOIN productos pr ON pr.id_producto = d.id_producto
       ${filtro.where} GROUP BY d.id_producto, pr.nombre ORDER BY cantidad DESC, total DESC LIMIT 10`,
      filtro.parametros
    );
    const cantidad = Number(resumen.n);
    const total = Number(resumen.total);
    return {
      periodo,
      filtros: {
        desde: filtros.desde ?? null,
        hasta: filtros.hasta ?? null,
        cliente: filtros.cliente ? Number(filtros.cliente) : null,
        producto: filtros.producto ? Number(filtros.producto) : null,
        metodo: filtros.metodo ?? null
      },
      totalVendido: total,
      cantidadVentas: cantidad,
      ticketPromedio: cantidad === 0 ? 0 : Math.round((total / cantidad) * 100) / 100,
      totalDescuentos: Number(resumen.descuentos),
      porPeriodo: porPeriodo.map((f) => ({ periodo: f.periodo, ventas: Number(f.ventas), total: Number(f.total) })),
      porMetodoPago: Object.fromEntries(R.METODOS_PAGO.map((m) => [m, Number(porMetodo.find((f) => f.metodo_pago === m)?.total ?? 0)])),
      productosMasVendidos: masVendidos.map((f) => ({ idProducto: f.id_producto, producto: f.nombre, cantidad: Number(f.cantidad), total: Number(f.total) }))
    };
  }

  // ================================================================ Indicador de desempeno (spec 020)
  // ---------------------------------------------------------------- HU-143
  /** HU-143 · FR-004: por mes total, mayor, menor, subtotal y descuentos (SC-002: solo pagadas). */
  async ventasMensuales(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirEntero('anio', filtros.anio, { requerido: false, minimo: 2000, maximo: 2100 });
    e.lanzarSiHay();
    const r = filtros.desde || filtros.hasta ? rangoIndicador(filtros) : rangoIndicador({ ...filtros, periodo: 'anio', fecha: `${filtros.anio ?? new Date().getFullYear()}-01-01` });
    const filas = await db.ejecutar(
      `SELECT DATE_FORMAT(v.fecha_venta, '%Y-%m') AS mes, COUNT(*) AS ventas, SUM(v.total) AS total, MAX(v.total) AS mayor, MIN(v.total) AS menor,
              SUM(v.subtotal) AS subtotal, SUM(v.descuento) AS descuentos
       FROM ventas v WHERE v.estado = 'pagada' AND DATE(v.fecha_venta) BETWEEN ? AND ? GROUP BY mes ORDER BY mes`,
      [r.desde, r.hasta]
    );
    const porMes = new Map(filas.map((f) => [f.mes, f]));
    const meses = [];
    for (let d = new Date(`${r.desde.slice(0, 7)}-01T12:00:00`); fechas.aFechaISO(d).slice(0, 7) <= r.hasta.slice(0, 7); d.setMonth(d.getMonth() + 1)) {
      const clave = fechas.aFechaISO(d).slice(0, 7);
      const f = porMes.get(clave);
      meses.push({
        mes: clave,
        nombre: MESES[d.getMonth()],
        ventas: Number(f?.ventas ?? 0),
        total: Number(f?.total ?? 0),
        ventaMayor: f ? Number(f.mayor) : null,
        ventaMenor: f ? Number(f.menor) : null,
        subtotal: Number(f?.subtotal ?? 0),
        descuentos: Number(f?.descuentos ?? 0)
      });
    }
    const total = Math.round(meses.reduce((s, m) => s + m.total, 0) * 100) / 100;
    return { ...r, totalVendido: total, cantidadVentas: meses.reduce((s, m) => s + m.ventas, 0), meses, sinDatos: filas.length === 0 };
  }
}

module.exports = new VentaService();
