/**
 * services/detalleCompra.service.js
 * ---------------------------------------------------------------------
 * Productos de cada compra (spec 006, FR-001). Tabla `detalle_compras`.
 * guardar() y cargarEn() los usa compra.service dentro de su transaccion.
 */

const db = require('../config/database');
const { DetalleCompra } = require('../models/DetalleCompra');
const compraService = () => require('./compra.service'); // carga perezosa: compra.service depende de este

class DetalleCompraService {
  async guardar(conexion, idCompra, detalles) {
    await conexion.execute('DELETE FROM detalle_compras WHERE id_compra = ?', [idCompra]);
    const valores = detalles.map(() => '(?, ?, ?, ?)').join(', ');
    await conexion.execute(
      `INSERT INTO detalle_compras (id_compra, id_producto, cantidad, precio_unitario) VALUES ${valores}`,
      detalles.flatMap((d) => Object.values(d.aFilaBaseDatos(idCompra)))
    );
  }

  async cargarEn(compra, conexion = null) {
    const sql = `SELECT d.id_detalle_compra, d.id_producto, d.cantidad, d.precio_unitario, pr.codigo, pr.nombre
                 FROM detalle_compras d INNER JOIN productos pr ON pr.id_producto = d.id_producto
                 WHERE d.id_compra = ? ORDER BY d.id_detalle_compra`;
    const filas = conexion ? (await conexion.execute(sql, [compra.id]))[0] : await db.ejecutar(sql, [compra.id]);
    // Toda compra tiene al menos un producto (HU-33), asi que el total recalculado coincide con el guardado.
    return compra.asignarDetalles(filas.map((f) => DetalleCompra.desdeFila(f)));
  }

  /** GET /compras/:id/detalles: lineas de la compra (404 si no existe). */
  async listarDeCompra(idCompra) {
    const compra = await this.cargarEn(await compraService().obtenerPorId(idCompra));
    return compra.detalles;
  }
}

module.exports = new DetalleCompraService();
