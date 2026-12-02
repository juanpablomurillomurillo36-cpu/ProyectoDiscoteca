/**
 * services/adjuntoCompra.service.js
 * ---------------------------------------------------------------------
 * Facturas y soportes de las compras (spec 006, HU-33 esc. 2, FR-002). Tabla `adjuntos_compra`.
 */

const db = require('../config/database');
const { AdjuntoCompra } = require('../models/AdjuntoCompra');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const { validarSoporte } = require('../utils/soportes');
const { BITACORA } = require('../utils/constants');
const compraService = () => require('./compra.service'); // carga perezosa: compra.service depende de este

class AdjuntoCompraService {
  #bitacora(conexion, autor, accion, id, valorAnterior, valorNuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_COMPRAS,
      accion,
      entidad: BITACORA.ENTIDAD_COMPRA,
      idEntidad: id,
      valorAnterior,
      valorNuevo
    });
  }

  /** HU-33 esc. 2 · FR-002 */
  async agregar(id, datos, autor) {
    const soporte = validarSoporte(datos);
    const idAdjunto = await db.conTransaccion(async (conexion) => {
      await compraService().obtenerParaEditar(conexion, id);
      const adjunto = AdjuntoCompra.desdeSoporte(id, soporte, autor.id);
      const f = adjunto.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO adjuntos_compra (id_compra, url, nombre, formato, tamano_bytes, id_usuario, fecha_carga) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [f.id_compra, f.url, f.nombre, f.formato, f.tamano_bytes, f.id_usuario, f.fecha_carga]
      );
      adjunto.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.ADJUNTAR, id, null, soporte);
      return r.insertId;
    });
    return { id: idAdjunto, idCompra: id, ...soporte };
  }
}

module.exports = new AdjuntoCompraService();
