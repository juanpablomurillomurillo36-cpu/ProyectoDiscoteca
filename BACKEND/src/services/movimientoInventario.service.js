/**
 * services/movimientoInventario.service.js
 * ---------------------------------------------------------------------
 * Kardex de existencias (spec 005, HU-28, RN-08, RN-09, RNF-SAF-03). Tabla `movimientos_inventario`.
 * registrarMovimiento() lo usan productos, compras (006), pedidos (016) y ventas (017):
 *   - bloquea la fila del producto (FOR UPDATE): dos ventas simultaneas de la ultima
 *     unidad se aplican en orden y la segunda recibe 409;
 *   - nunca deja la existencia negativa; pasa a agotado con 0 y vuelve a activo al entrar mercancia.
 */

const { Producto } = require('../models/Producto');
const { MovimientoInventario } = require('../models/MovimientoInventario');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado } = require('../utils/consulta');
const productoService = () => require('./producto.service'); // carga perezosa: producto.service depende de este

class MovimientoInventarioService {
  /** HU-28 esc. 3: kardex del producto. */
  async kardex(id, filtros = {}) {
    await productoService().obtenerPorId(id);
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL().agregar('m.id_producto = ?', id);
    filtro.siHay(filtros.desde, 'DATE(m.fecha) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(m.fecha) <= ?');
    const pagina = await listarPaginado({
      select: 'm.*, u.nombre_usuario',
      desde: 'movimientos_inventario m LEFT JOIN usuarios u ON u.id_usuario = m.id_usuario',
      filtro,
      orden: 'm.fecha DESC, m.id_movimiento DESC',
      query: filtros
    });
    return { ...pagina, datos: pagina.filas.map((f) => MovimientoInventario.desdeFila(f)) };
  }

  /**
   * @param {object} m
   * @param {number} m.idProducto
   * @param {string} m.tipo             REGLAS_PRODUCTO.MOVIMIENTO.*
   * @param {number} m.cantidad         con signo (+ entrada, - salida)
   * @param {boolean} [m.controlarMaximo=false]  true en ajustes manuales (RN-08)
   * @param {number|null} [m.costoUnitario]      compras: recalcula el costo promedio
   * @returns {Promise<{ producto: Producto, movimiento: MovimientoInventario, alcanzoMinimo: boolean }>}
   */
  async registrarMovimiento(conexion, m) {
    const producto = await productoService().obtenerBloqueado(conexion, m.idProducto);
    const anterior = producto.existencia;
    const resultado = anterior + Number(m.cantidad);

    if (resultado < 0) throw AppError.reglaNegocio(MENSAJES.PRODUCTO.NEGATIVO(anterior));
    if (m.controlarMaximo && Number(m.cantidad) > 0 && resultado > producto.stockMaximo) {
      throw AppError.reglaNegocio(MENSAJES.PRODUCTO.SOBRE_MAXIMO(producto.stockMaximo, resultado));
    }

    if (m.costoUnitario !== undefined && m.costoUnitario !== null && Number(m.cantidad) > 0) {
      producto.recalcularCostoPromedio(m.cantidad, m.costoUnitario);
    }
    producto.aplicarMovimiento(m.cantidad);
    producto.marcarActualizado();

    const f = producto.aFilaBaseDatos();
    await conexion.execute(
      'UPDATE productos SET stock_actual = ?, estado = ?, costo_promedio = ?, fecha_actualizacion = ? WHERE id_producto = ?',
      [f.stock_actual, f.estado, f.costo_promedio, f.fecha_actualizacion, producto.id]
    );

    const movimiento = new MovimientoInventario({
      idProducto: producto.id,
      tipo: m.tipo,
      cantidad: m.cantidad,
      stockResultante: producto.existencia,
      motivo: m.motivo ?? null,
      documentoRef: m.documentoRef ?? null,
      fechaReferencia: m.fechaReferencia ?? null,
      idUsuario: m.idUsuario ?? null
    });
    const fm = movimiento.aFilaBaseDatos();
    const [r] = await conexion.execute(
      `INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, stock_resultante, motivo, documento_ref, fecha_referencia, id_usuario, fecha)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [fm.id_producto, fm.tipo, fm.cantidad, fm.stock_resultante, fm.motivo, fm.documento_ref, fm.fecha_referencia, fm.id_usuario, fm.fecha]
    );
    movimiento.id = r.insertId;

    return {
      producto,
      movimiento,
      alcanzoMinimo: anterior > producto.stockMinimo && producto.existencia <= producto.stockMinimo
    };
  }
}

module.exports = new MovimientoInventarioService();
