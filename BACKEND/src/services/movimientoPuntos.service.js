/**
 * services/movimientoPuntos.service.js
 * ---------------------------------------------------------------------
 * Kardex de puntos de los clientes (spec 019): acumulacion, reversion y canje
 * (HU-135..HU-139).
 * RNF-SAF-03: cada movimiento bloquea la fila del cliente (FOR UPDATE), corre en la
 * transaccion de la venta, el ingreso o el canje y deja `puntos_acumulados` igual a
 * la suma del kardex (SC-001).
 */

const db = require('../config/database');
const { Recompensa } = require('../models/Recompensa');
const { MovimientoPuntos } = require('../models/MovimientoPuntos');
const { CodigoQR } = require('../models/CodigoQR');
const bitacora = require('./bitacora.service');
const clienteService = require('./cliente.service');
const clienteVipService = require('./clienteVip.service');
const ventaService = require('./venta.service');
const ingresoService = require('./ingreso.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { EMPRESA, BITACORA } = require('../utils/constants');
const reglaPuntosService = require('./reglaPuntos.service');

const COLUMNAS_RECOMPENSA = 'k.*, p.nombre AS nombre_producto';
const DESDE_RECOMPENSA = 'recompensas k LEFT JOIN productos p ON p.id_producto = k.id_producto';
const COLUMNAS_MOV = 'm.*, v.comprobante_no, k.nombre AS nombre_recompensa';
const DESDE_MOV = 'movimientos_puntos m LEFT JOIN ventas v ON v.id_venta = m.id_venta LEFT JOIN recompensas k ON k.id_recompensa = m.id_recompensa';

class MovimientoPuntosService {
  constructor() {
    // RN-38: la acumulacion y la reversion corren dentro de la transaccion de la venta (017) y del ingreso (009).
    ventaService.suscribirPago((conexion, evento) => this.alPagarVenta(conexion, evento));
    ventaService.suscribirAnulacion((conexion, evento) => this.alAnularVenta(conexion, evento));
    ingresoService.suscribirEntrada((conexion, evento) => this.alIngresar(conexion, evento));
  }

  #bitacora(conexion, idUsuario, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: idUsuario ?? null, modulo: BITACORA.MODULO_PUNTOS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ kardex
  /**
   * Registra un movimiento y actualiza el saldo del cliente (bloqueado).
   * @returns {Promise<{ movimiento: MovimientoPuntos, saldoAnterior: number }>}
   */
  async #mover(conexion, { idCliente, tipo, puntos, descripcion, idVenta = null, idIngreso = null, nocheIngreso = null, idRecompensa = null, idUsuario = null }) {
    const [filas] = await conexion.execute('SELECT COALESCE(puntos_acumulados, 0) AS saldo FROM clientes WHERE id_cliente = ? FOR UPDATE', [idCliente]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO);
    const saldoAnterior = Number(filas[0].saldo);
    const saldo = saldoAnterior + puntos;
    if (saldo < 0) throw AppError.reglaNegocio(MENSAJES.PUNTOS.SALDO_INSUFICIENTE(saldoAnterior, -puntos));
    const movimiento = new MovimientoPuntos({ idCliente, tipo, puntos, saldoResultante: saldo, descripcion, idVenta, idIngreso, nocheIngreso, idRecompensa, idUsuario });
    const f = movimiento.aFilaBaseDatos();
    const columnas = Object.keys(f);
    const [r] = await conexion.execute(`INSERT INTO movimientos_puntos (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
    movimiento.id = r.insertId;
    await conexion.execute('UPDATE clientes SET puntos_acumulados = ?, fecha_actualizacion_puntos = ? WHERE id_cliente = ?', [saldo, f.fecha, idCliente]);
    await this.#bitacora(conexion, idUsuario, tipo, BITACORA.ENTIDAD_MOVIMIENTO_PUNTOS, movimiento.id, { saldo: saldoAnterior }, { saldo, puntos, idVenta, idIngreso, idRecompensa });
    return { movimiento, saldoAnterior };
  }

  /**
   * FR-001, RN-38: la regla por producto o servicio prevalece; el resto del neto
   * suma para la regla por valor. Luego se aplica el multiplicador VIP (hacia abajo).
   */
  async calcularVenta(conexion, venta) {
    const reglas = await reglaPuntosService.activas(conexion);
    const porValor = reglas.find((r) => r.tipo === 'por_valor');
    let puntos = 0;
    let acumulable = 0;
    for (const d of venta.detalles) {
      const especifica = reglas.find((r) => (d.esProducto() ? r.tipo === 'por_producto' && r.idProducto === d.idProducto : r.tipo === 'por_servicio' && r.idServicio === d.idServicio));
      if (especifica) puntos += especifica.puntos * d.cantidad;
      else acumulable += d.neto;
    }
    if (porValor && porValor.valorBase > 0) puntos += Math.floor(acumulable / porValor.valorBase) * porValor.puntos;
    const { multiplicadorPuntos } = await clienteVipService.beneficiosDe(venta.idCliente, conexion);
    return Math.floor(puntos * Number(multiplicadorPuntos ?? 1));
  }

  /** HU-136 esc. 1: gancho de ventas (017). Devuelve los puntos otorgados. */
  async alPagarVenta(conexion, { venta, autor }) {
    if (venta.idCliente === null) return 0;
    const puntos = await this.calcularVenta(conexion, venta);
    if (puntos <= 0) return 0;
    await this.#mover(conexion, { idCliente: venta.idCliente, tipo: 'acumulacion', puntos, descripcion: MENSAJES.PUNTOS.POR_VENTA(venta.numeroComprobante), idVenta: venta.id, idUsuario: autor?.id });
    return puntos;
  }

  /**
   * RN-38: al anular se revierten los puntos de esa venta. Si el cliente ya los gasto,
   * se revierte lo que alcanza el saldo (nunca negativo, RN-39) y queda anotado.
   */
  async alAnularVenta(conexion, { venta, autor }) {
    if (venta.idCliente === null) return;
    const [filas] = await conexion.execute('SELECT COALESCE(SUM(puntos), 0) AS neto FROM movimientos_puntos WHERE id_venta = ?', [venta.id]);
    const pendiente = Number(filas[0].neto);
    if (pendiente <= 0) return;
    const [saldoFila] = await conexion.execute('SELECT COALESCE(puntos_acumulados, 0) AS saldo FROM clientes WHERE id_cliente = ? FOR UPDATE', [venta.idCliente]);
    const revertir = Math.min(pendiente, Number(saldoFila[0].saldo));
    if (revertir <= 0) return;
    const descripcion = revertir < pendiente ? MENSAJES.PUNTOS.REVERSION_PARCIAL(venta.numeroComprobante, revertir, pendiente) : MENSAJES.PUNTOS.REVERSION(venta.numeroComprobante);
    await this.#mover(conexion, { idCliente: venta.idCliente, tipo: 'reversion', puntos: -revertir, descripcion, idVenta: venta.id, idUsuario: autor?.id });
  }

  /** HU-136 esc. 2: gancho de ingresos (009), una sola vez por noche. */
  async alIngresar(conexion, { cliente, ingreso, beneficios, usuario }) {
    const regla = (await reglaPuntosService.activas(conexion)).find((r) => r.tipo === 'por_ingreso');
    if (!regla) return;
    const noche = fechas.aFechaISO(ingreso.noche);
    const [ya] = await conexion.execute('SELECT id_movimiento FROM movimientos_puntos WHERE id_cliente = ? AND noche_ingreso = ? FOR UPDATE', [cliente.id, noche]);
    if (ya.length > 0) return;
    const puntos = Math.floor(regla.puntos * Number(beneficios?.multiplicadorPuntos ?? 1));
    if (puntos <= 0) return;
    await this.#mover(conexion, { idCliente: cliente.id, tipo: 'acumulacion', puntos, descripcion: MENSAJES.PUNTOS.POR_INGRESO(noche), idIngreso: ingreso.id, nocheIngreso: noche, idUsuario: usuario?.id });
  }

  /** FR-006: saldo actual para el comprobante de la venta. */
  async saldoActual(idCliente) {
    const fila = await db.obtenerUno('SELECT COALESCE(puntos_acumulados, 0) AS saldo FROM clientes WHERE id_cliente = ?', [idCliente]);
    return fila === null ? null : Number(fila.saldo);
  }

  // ================================================================ HU-135 saldo
  async #fichaCliente(idCliente) {
    const fila = await db.obtenerUno(
      `SELECT c.id_cliente, c.primer_nombre, c.segundo_nombre, c.primer_apellido, c.segundo_apellido, c.documento, c.estado,
              COALESCE(c.puntos_acumulados, 0) AS saldo, c.fecha_actualizacion_puntos
       FROM clientes c WHERE c.id_cliente = ?`,
      [idCliente]
    );
    if (fila === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO);
    return fila;
  }

  /** HU-135 esc. 1 · FR-004: saldo, ultima actualizacion, nivel VIP y ultimos movimientos. */
  async saldoDe(idCliente) {
    const f = await this.#fichaCliente(idCliente);
    const beneficios = await clienteVipService.beneficiosDe(idCliente);
    const ultimos = await db.ejecutar(`SELECT ${COLUMNAS_MOV} FROM ${DESDE_MOV} WHERE m.id_cliente = ? ORDER BY m.fecha DESC, m.id_movimiento DESC LIMIT 10`, [idCliente]);
    return {
      cliente: { id: f.id_cliente, nombreCompleto: [f.primer_nombre, f.segundo_nombre, f.primer_apellido, f.segundo_apellido].filter(Boolean).join(' '), numeroDocumento: f.documento, estado: f.estado },
      saldo: Number(f.saldo),
      ultimaActualizacion: fechas.aFechaHoraISO(f.fecha_actualizacion_puntos),
      vip: { esVip: beneficios.esVip, nivel: beneficios.nivel, multiplicadorPuntos: Number(beneficios.multiplicadorPuntos ?? 1) },
      ultimosMovimientos: ultimos.map((m) => MovimientoPuntos.desdeFila(m).toJSON())
    };
  }

  /** HU-135: busqueda por id, nombre, documento (?q) o QR (?token). */
  async buscarClientes(filtros = {}) {
    const e = new ColectorErrores();
    if (!filtros.q && !filtros.token) e.agregar('q', MENSAJES.PUNTOS.BUSQUEDA_VACIA);
    e.exigirTexto('token', filtros.token, { requerido: false, maximo: 64 });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    if (filtros.token) {
      const qr = CodigoQR.desdeFila(await db.obtenerUno("SELECT * FROM codigos_qr WHERE token = ? AND estado = 'activo'", [String(filtros.token).trim().toLowerCase()]));
      filtro.agregar('c.id_cliente = ?', qr === null ? 0 : qr.idCliente);
    } else {
      const texto = formato.limpiarTexto(filtros.q);
      if (/^\d+$/.test(texto)) filtro.agregar('(c.id_cliente = ? OR c.documento = ?)', Number(texto), texto);
      else filtro.agregar("(CONCAT_WS(' ', c.primer_nombre, c.segundo_nombre, c.primer_apellido, c.segundo_apellido) LIKE ? OR c.documento LIKE ?)", patronLike(texto), patronLike(texto));
    }
    const pagina = await listarPaginado({
      select: 'c.id_cliente, c.primer_nombre, c.primer_apellido, c.documento, c.estado, COALESCE(c.puntos_acumulados, 0) AS saldo, c.fecha_actualizacion_puntos',
      desde: 'clientes c',
      filtro,
      orden: 'c.primer_nombre, c.primer_apellido',
      query: filtros
    });
    const datos = pagina.filas.map((f) => ({
      id: f.id_cliente,
      nombreCompleto: [f.primer_nombre, f.primer_apellido].filter(Boolean).join(' '),
      numeroDocumento: `****${String(f.documento).slice(-4)}`,
      estado: f.estado,
      saldo: Number(f.saldo),
      ultimaActualizacion: fechas.aFechaHoraISO(f.fecha_actualizacion_puntos)
    }));
    return { ...pagina, datos };
  }

  /** HU-135: historial paginado; ?tipo&desde&hasta */
  async movimientosDe(idCliente, filtros = {}) {
    await this.#fichaCliente(idCliente);
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, MovimientoPuntos.TIPOS, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.agregar('m.id_cliente = ?', idCliente);
    filtro.siHay(filtros.tipo, 'm.tipo = ?');
    filtro.siHay(filtros.desde, 'DATE(m.fecha) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(m.fecha) <= ?');
    const pagina = await listarPaginado({ select: COLUMNAS_MOV, desde: DESDE_MOV, filtro, orden: 'm.fecha DESC, m.id_movimiento DESC', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => MovimientoPuntos.desdeFila(f)) };
  }

  // ================================================================ HU-137 canje
  /** HU-137 · FR-007, FR-008, RN-39. Dos canjes simultaneos: el bloqueo del cliente los serializa. */
  async canjear(datos, autor) {
    const e = new ColectorErrores();
    if (datos?.idCliente === undefined && datos?.token === undefined) e.agregar('idCliente', MENSAJES.INGRESO.IDENTIFICAR);
    e.exigirId('idCliente', datos?.idCliente, { requerido: false });
    e.exigirTexto('token', datos?.token, { requerido: false, maximo: 64 });
    e.exigirId('idRecompensa', datos?.idRecompensa);
    e.lanzarSiHay();
    const resultado = await db.conTransaccion(async (conexion) => {
      let idCliente = datos.idCliente === undefined ? null : Number(datos.idCliente);
      if (datos.token !== undefined) {
        const [qr] = await conexion.execute("SELECT * FROM codigos_qr WHERE token = ? AND estado = 'activo'", [String(datos.token).trim().toLowerCase()]);
        if (qr.length === 0) throw AppError.noEncontrado(MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO);
        idCliente = qr[0].id_cliente;
      }
      const [existe] = await conexion.execute('SELECT id_cliente FROM clientes WHERE id_cliente = ?', [idCliente]);
      if (existe.length === 0) throw AppError.noEncontrado(MENSAJES.PUNTOS.CLIENTE_NO_ENCONTRADO);
      const cliente = await clienteService.verificarActivo(conexion, idCliente);
      const [filas] = await conexion.execute(`SELECT ${COLUMNAS_RECOMPENSA} FROM ${DESDE_RECOMPENSA} WHERE k.id_recompensa = ? FOR UPDATE`, [Number(datos.idRecompensa)]);
      const recompensa = Recompensa.desdeFila(filas[0]);
      if (recompensa === null) throw AppError.noEncontrado(MENSAJES.PUNTOS.RECOMPENSA_NO_EXISTE(datos.idRecompensa));
      if (!recompensa.estaDisponible()) throw AppError.reglaNegocio(MENSAJES.PUNTOS.NO_DISPONIBLE(recompensa.nombre));
      const { movimiento, saldoAnterior } = await this.#mover(conexion, {
        idCliente,
        tipo: 'canje',
        puntos: -recompensa.puntosRequeridos,
        descripcion: MENSAJES.PUNTOS.POR_CANJE(recompensa.nombre),
        idRecompensa: recompensa.id,
        idUsuario: autor.id
      });
      const stockAnterior = recompensa.stock;
      if (recompensa.stock !== null) {
        // La fila de la recompensa esta bloqueada (FOR UPDATE): el descuento no se pisa con otro canje.
        recompensa.descontarStock();
        const f = recompensa.aFilaBaseDatos();
        await conexion.execute('UPDATE recompensas SET stock = ?, fecha_actualizacion = ? WHERE id_recompensa = ?', [f.stock, f.fecha_actualizacion, recompensa.id]);
      }
      await this.#bitacora(conexion, autor.id, BITACORA.CANJEAR, BITACORA.ENTIDAD_RECOMPENSA, recompensa.id, { stock: stockAnterior }, { idCliente, idMovimiento: movimiento.id });
      return { movimiento, saldoAnterior, recompensa, cliente };
    });
    const m = resultado.movimiento.toJSON();
    return {
      numeroComprobante: `C-${String(m.id).padStart(6, '0')}`,
      empresa: { ...EMPRESA },
      fechaHora: m.fecha,
      cliente: { id: resultado.cliente.id, nombreCompleto: resultado.cliente.nombreCompleto },
      recompensa: { id: resultado.recompensa.id, nombre: resultado.recompensa.nombre, tipo: resultado.recompensa.tipo, valorDescuento: resultado.recompensa.valorDescuento },
      puntosCanjeados: resultado.recompensa.puntosRequeridos,
      saldoAnterior: resultado.saldoAnterior,
      saldoNuevo: m.saldoResultante,
      idMovimiento: m.id
    };
  }

  // ================================================================ HU-138 reporte
  /** HU-138 · FR-009: ?desde&hasta&formato=json */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(m.fecha) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(m.fecha) <= ?');
    const y = filtro.where ? 'AND' : 'WHERE';
    const [t] = await db.ejecutar(
      `SELECT COALESCE(SUM(CASE WHEN m.tipo = 'acumulacion' THEN m.puntos END), 0) AS acumulados,
              COALESCE(-SUM(CASE WHEN m.tipo = 'canje' THEN m.puntos END), 0) AS canjeados,
              COALESCE(-SUM(CASE WHEN m.tipo = 'reversion' THEN m.puntos END), 0) AS revertidos,
              COALESCE(SUM(CASE WHEN m.tipo = 'ajuste' THEN m.puntos END), 0) AS ajustes,
              COUNT(DISTINCT CASE WHEN m.tipo = 'acumulacion' THEN m.id_cliente END) AS clientes_acumularon,
              SUM(m.tipo = 'canje') AS canjes
       FROM movimientos_puntos m ${filtro.where}`,
      filtro.parametros
    );
    const porRecompensa = await db.ejecutar(
      `SELECT k.id_recompensa, k.nombre, COUNT(*) AS canjes, -SUM(m.puntos) AS puntos FROM movimientos_puntos m INNER JOIN recompensas k ON k.id_recompensa = m.id_recompensa
       ${filtro.where} ${y} m.tipo = 'canje' GROUP BY k.id_recompensa, k.nombre ORDER BY puntos DESC`,
      filtro.parametros
    );
    const diaria = await db.ejecutar(
      `SELECT DATE_FORMAT(m.fecha, '%Y-%m-%d') AS dia, COALESCE(SUM(CASE WHEN m.tipo = 'acumulacion' THEN m.puntos END), 0) AS acumulados,
              COALESCE(-SUM(CASE WHEN m.tipo = 'canje' THEN m.puntos END), 0) AS canjeados
       FROM movimientos_puntos m ${filtro.where} GROUP BY dia ORDER BY dia`,
      filtro.parametros
    );
    const top = await db.ejecutar(
      `SELECT m.id_cliente, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre, SUM(m.puntos) AS puntos
       FROM movimientos_puntos m INNER JOIN clientes c ON c.id_cliente = m.id_cliente ${filtro.where} ${y} m.tipo = 'acumulacion'
       GROUP BY m.id_cliente, nombre ORDER BY puntos DESC LIMIT 10`,
      filtro.parametros
    );
    const [vigente] = await db.ejecutar('SELECT COALESCE(SUM(puntos_acumulados), 0) AS saldo, SUM(COALESCE(puntos_acumulados, 0) > 0) AS clientes FROM clientes');
    return {
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null },
      puntosAcumulados: Number(t.acumulados),
      puntosCanjeados: Number(t.canjeados),
      puntosRevertidos: Number(t.revertidos),
      ajustes: Number(t.ajustes),
      canjes: Number(t.canjes ?? 0),
      clientesQueAcumularon: Number(t.clientes_acumularon),
      saldoVigenteTotal: Number(vigente.saldo),
      clientesConSaldo: Number(vigente.clientes ?? 0),
      canjeadosPorRecompensa: porRecompensa.map((f) => ({ idRecompensa: f.id_recompensa, recompensa: f.nombre, canjes: Number(f.canjes), puntos: Number(f.puntos) })),
      actividadDiaria: diaria.map((f) => ({ fecha: f.dia, acumulados: Number(f.acumulados), canjeados: Number(f.canjeados) })),
      clientesQueMasAcumularon: top.map((f) => ({ idCliente: f.id_cliente, nombre: f.nombre, puntos: Number(f.puntos) }))
    };
  }

  // ================================================================ HU-139 mis puntos
  /** HU-139 · FR-003, FR-010 */
  async misPuntos(usuario) {
    const fila = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    const { saldo, ultimaActualizacion, vip } = await this.saldoDe(fila.id_cliente);
    const movimientos = await db.ejecutar(`SELECT ${COLUMNAS_MOV} FROM ${DESDE_MOV} WHERE m.id_cliente = ? ORDER BY m.fecha DESC, m.id_movimiento DESC LIMIT 50`, [fila.id_cliente]);
    const recompensas = await db.ejecutar(`SELECT ${COLUMNAS_RECOMPENSA} FROM ${DESDE_RECOMPENSA} WHERE k.estado = 'activa' ORDER BY k.puntos_requeridos, k.nombre`);
    return {
      saldo,
      ultimaActualizacion,
      vip,
      movimientos: movimientos.map((m) => MovimientoPuntos.desdeFila(m).toJSON()),
      recompensas: recompensas.map((r) => Recompensa.desdeFila(r).toJSON(saldo))
    };
  }
}

module.exports = new MovimientoPuntosService();
