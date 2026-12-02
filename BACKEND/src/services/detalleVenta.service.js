/**
 * services/detalleVenta.service.js
 * ---------------------------------------------------------------------
 * Lineas de cada venta (spec 017, FR-001, FR-002). Tabla `detalle_ventas`.
 * guardar() y cargarEn() los usa venta.service dentro de su transaccion.
 */

const db = require('../config/database');
const { DetalleVenta } = require('../models/DetalleVenta');
const ventaService = () => require('./venta.service'); // carga perezosa: venta.service depende de este

class DetalleVentaService {
  async cargarEn(venta, conexion = null) {
    const sql = `SELECT d.*, COALESCE(pr.nombre, s.nombre) AS nombre_item, pr.contiene_alcohol
                 FROM detalle_ventas d LEFT JOIN productos pr ON pr.id_producto = d.id_producto LEFT JOIN servicios s ON s.id_servicio = d.id_servicio
                 WHERE d.id_venta = ? ORDER BY d.id_detalle_venta`;
    const filas = conexion ? (await conexion.execute(sql, [venta.id]))[0] : await db.ejecutar(sql, [venta.id]);
    return venta.asignarDetalles(filas.map((f) => DetalleVenta.desdeFila(f)));
  }

  /** Inserta las lineas de la venta (dentro de la transaccion de venta.service). */
  async guardar(conexion, idVenta, detalles) {
    const filas = detalles.map((d) => d.aFila(idVenta));
    await conexion.execute(
      `INSERT INTO detalle_ventas (id_venta, id_producto, id_servicio, cantidad, precio_unitario, descuento) VALUES ${filas.map(() => '(?, ?, ?, ?, ?, ?)').join(', ')}`,
      filas.flat()
    );
  }

  /** GET /ventas/:id/detalles: lineas de la venta (404 si no existe). */
  async listarDeVenta(idVenta) {
    const venta = await this.cargarEn(await ventaService().obtenerPorId(idVenta));
    return venta.detalles;
  }
}

module.exports = new DetalleVentaService();
