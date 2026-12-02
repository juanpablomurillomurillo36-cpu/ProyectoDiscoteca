/**
 * services/eventoServicio.service.js
 * ---------------------------------------------------------------------
 * Servicios que el cliente pide para su fiesta privada (spec 015, HU-108, FR-010, FR-015).
 * Tabla `evento_servicios`: el precio unitario se congela al momento de la solicitud.
 */

const db = require('../config/database');
const { EventoServicio } = require('../models/EventoServicio');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const servicioService = require('./servicio.service');
const eventoService = () => require('./evento.service'); // carga perezosa: evento.service depende de este

class EventoServicioService {
  validar(e, servicios) {
    if (servicios === undefined) return;
    if (!Array.isArray(servicios)) return e.agregar('servicios', MENSAJES.VALIDACION.LISTA('servicios'));
    servicios.forEach((s, i) => {
      e.exigirId(`servicios[${i}].idServicio`, s?.idServicio);
      e.exigirEntero(`servicios[${i}].cantidad`, s?.cantidad, { requerido: false, minimo: 1, maximo: 50 });
    });
  }

  async guardar(conexion, idEvento, servicios) {
    await conexion.execute('DELETE FROM evento_servicios WHERE id_evento = ?', [idEvento]);
    for (const item of servicios ?? []) {
      const servicio = await servicioService.verificarActivo(conexion, Number(item.idServicio), 'servicios');
      // El precio unitario se congela al momento de la solicitud.
      const solicitado = new EventoServicio({ idEvento, idServicio: servicio.id, cantidad: item.cantidad ?? 1, precioUnitario: servicio.precio });
      const f = solicitado.aFilaBaseDatos();
      await conexion.execute('INSERT INTO evento_servicios (id_evento, id_servicio, cantidad, precio_unitario) VALUES (?, ?, ?, ?)', [
        f.id_evento,
        f.id_servicio,
        f.cantidad,
        f.precio_unitario
      ]);
    }
  }

  async deEvento(idEvento) {
    const filas = await db.ejecutar(
      'SELECT es.*, s.nombre FROM evento_servicios es INNER JOIN servicios s ON s.id_servicio = es.id_servicio WHERE es.id_evento = ? ORDER BY s.nombre',
      [idEvento]
    );
    const servicios = filas.map((f) => ({ idServicio: f.id_servicio, servicio: f.nombre, cantidad: Number(f.cantidad), precioUnitario: Number(f.precio_unitario), subtotal: Number(f.cantidad) * Number(f.precio_unitario) }));
    return { servicios, valorEstimado: servicios.reduce((s, x) => s + x.subtotal, 0) };
  }

  /** HU-110 · FR-015 */
  async cambiarDeFiesta(usuario, idEvento, datos) {
    const evento = await eventoService().propia(usuario, idEvento);
    eventoService().exigirSolicitada(evento);
    const e = new ColectorErrores();
    e.exigirLista('servicios', datos?.servicios, { minimo: 0 });
    this.validar(e, datos?.servicios);
    e.lanzarSiHay();
    await db.conTransaccion((conexion) => this.guardar(conexion, idEvento, datos.servicios));
    return eventoService().detalleFiesta(usuario, idEvento);
  }
}

module.exports = new EventoServicioService();
