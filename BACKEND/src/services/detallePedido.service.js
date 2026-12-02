/**
 * services/detallePedido.service.js
 * ---------------------------------------------------------------------
 * Lineas de cada pedido (spec 016, FR-001). Tabla `detalle_pedido`.
 * guardar() y cargarEn() los usa pedido.service dentro de su transaccion.
 */

const db = require('../config/database');
const { DetallePedido } = require('../models/DetallePedido');
const pedidoService = () => require('./pedido.service'); // carga perezosa: pedido.service depende de este

class DetallePedidoService {
  async guardar(conexion, idPedido, detalles) {
    await conexion.execute('DELETE FROM detalle_pedido WHERE id_pedido = ?', [idPedido]);
    await conexion.execute(
      `INSERT INTO detalle_pedido (id_pedido, id_producto, id_servicio, cantidad, precio_unitario) VALUES ${detalles.map(() => '(?, ?, ?, ?, ?)').join(', ')}`,
      detalles.flatMap((d) => d.aFila(idPedido))
    );
  }

  async cargarEn(pedido, conexion = null) {
    const sql = `SELECT d.*, COALESCE(pr.nombre, s.nombre) AS nombre_item, pr.contiene_alcohol
                 FROM detalle_pedido d LEFT JOIN productos pr ON pr.id_producto = d.id_producto LEFT JOIN servicios s ON s.id_servicio = d.id_servicio
                 WHERE d.id_pedido = ? ORDER BY d.id_detalle`;
    const filas = conexion ? (await conexion.execute(sql, [pedido.id]))[0] : await db.ejecutar(sql, [pedido.id]);
    return pedido.asignarDetalles(filas.map((f) => DetallePedido.desdeFila(f)));
  }

  /** GET /pedidos/:id/detalles: lineas de la pedido (404 si no existe). */
  async listarDePedido(idPedido) {
    const pedido = await this.cargarEn(await pedidoService().obtenerPorId(idPedido));
    return pedido.detalles;
  }
}

module.exports = new DetallePedidoService();
