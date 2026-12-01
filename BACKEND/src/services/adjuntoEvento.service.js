/**
 * services/adjuntoEvento.service.js
 * ---------------------------------------------------------------------
 * Presentaciones y archivos de los eventos (spec 014, HU-89, FR-003). Tabla `adjuntos_evento`.
 * PDF, PPTX, JPG o PNG de maximo 10 MB.
 */

const db = require('../config/database');
const { AdjuntoEvento } = require('../models/AdjuntoEvento');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const MENSAJES = require('../utils/mensajes');
const { validarSoporte } = require('../utils/soportes');
const { REGLAS_EVENTO: R, BITACORA } = require('../utils/constants');
const eventoService = () => require('./evento.service'); // carga perezosa: evento.service depende de este

class AdjuntoEventoService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion, entidad: BITACORA.ENTIDAD_EVENTO, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  /** HU-89 · FR-003: PDF, PPTX, JPG o PNG de maximo 10 MB. */
  async agregar(id, datos, autor) {
    const soporte = validarSoporte(datos, undefined, {
      formatos: R.FORMATOS_ADJUNTO,
      maximoBytes: R.TAMANO_ADJUNTO_BYTES,
      mensajeFormato: MENSAJES.EVENTO.ADJUNTO_FORMATO,
      mensajeTamano: MENSAJES.EVENTO.ADJUNTO_TAMANO
    });
    const idAdjunto = await db.conTransaccion(async (conexion) => {
      await eventoService().obtenerParaEditar(conexion, id);
      const adjunto = AdjuntoEvento.desdeSoporte(id, soporte);
      const f = adjunto.aFilaBaseDatos();
      const [r] = await conexion.execute('INSERT INTO adjuntos_evento (id_evento, url, nombre, formato, tamano_bytes, fecha_carga) VALUES (?, ?, ?, ?, ?, ?)', [
        f.id_evento,
        f.url,
        f.nombre,
        f.formato,
        f.tamano_bytes,
        f.fecha_carga
      ]);
      adjunto.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.ADJUNTAR, id, null, soporte);
      return r.insertId;
    });
    return { id: idAdjunto, idEvento: id, ...soporte };
  }
}

module.exports = new AdjuntoEventoService();
