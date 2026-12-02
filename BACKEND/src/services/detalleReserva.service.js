/**
 * services/detalleReserva.service.js
 * ---------------------------------------------------------------------
 * Lineas de cada reserva (spec 013, FR-004). Tabla `detalle_reserva`.
 * guardar() y cargarEn() los usa reserva.service dentro de su transaccion.
 */

const db = require('../config/database');
const { DetalleReserva } = require('../models/DetalleReserva');
const reservaService = () => require('./reserva.service'); // carga perezosa: reserva.service depende de este

class DetalleReservaService {
  async guardar(conexion, idReserva, detalles) {
    await conexion.execute('DELETE FROM detalle_reserva WHERE id_reserva = ?', [idReserva]);
    if (detalles.length === 0) return;
    await conexion.execute(
      `INSERT INTO detalle_reserva (id_reserva, id_servicio, cantidad, precio_unitario, descuento) VALUES ${detalles.map(() => '(?, ?, ?, ?, ?)').join(', ')}`,
      detalles.flatMap((d) => d.aFilaBaseDatos(idReserva))
    );
  }

  async cargarEn(reserva, conexion = null) {
    const sql = `SELECT d.*, s.nombre AS nombre_servicio FROM detalle_reserva d INNER JOIN servicios s ON s.id_servicio = d.id_servicio
                 WHERE d.id_reserva = ? ORDER BY d.id_detalle_reserva`;
    const filas = conexion ? (await conexion.execute(sql, [reserva.id]))[0] : await db.ejecutar(sql, [reserva.id]);
    return reserva.asignarDetalles(filas.map((f) => DetalleReserva.desdeFila(f)));
  }

  /** GET /reservas/:id/detalles: lineas de la reserva (404 si no existe). */
  async listarDeReserva(idReserva) {
    const reserva = await this.cargarEn(await reservaService().obtenerPorId(idReserva));
    return reserva.detalles;
  }
}

module.exports = new DetalleReservaService();
