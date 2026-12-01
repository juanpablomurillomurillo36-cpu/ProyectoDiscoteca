/**
 * services/adjuntoVip.service.js
 * ---------------------------------------------------------------------
 * Documentos de la condicion VIP (spec 008, FR-001). Tabla `adjuntos_vip`.
 */

const db = require('../config/database');
const { AdjuntoVip } = require('../models/AdjuntoVip');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const { validarSoporte } = require('../utils/soportes');
const { BITACORA } = require('../utils/constants');
const clienteVipService = () => require('./clienteVip.service'); // carga perezosa: clienteVip.service depende de este

class AdjuntoVipService {
  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor?.id ?? null,
      modulo: BITACORA.MODULO_VIP,
      accion,
      entidad,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  async agregar(id, datos, autor) {
    const soporte = validarSoporte(datos);
    const idAdjunto = await db.conTransaccion(async (conexion) => {
      await clienteVipService().obtenerParaEditar(conexion, id);
      const adjunto = AdjuntoVip.desdeSoporte(id, soporte);
      const f = adjunto.aFilaBaseDatos();
      const [r] = await conexion.execute(
        'INSERT INTO adjuntos_vip (id_cliente_vip, url, nombre, formato, tamano_bytes, fecha_carga) VALUES (?, ?, ?, ?, ?, ?)',
        [f.id_cliente_vip, f.url, f.nombre, f.formato, f.tamano_bytes, f.fecha_carga]
      );
      adjunto.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.ADJUNTAR, BITACORA.ENTIDAD_CLIENTE_VIP, id, null, soporte);
      return r.insertId;
    });
    return { id: idAdjunto, idClienteVip: id, ...soporte };
  }
}

module.exports = new AdjuntoVipService();
