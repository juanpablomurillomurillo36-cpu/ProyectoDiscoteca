/**
 * services/documentoProveedor.service.js
 * ---------------------------------------------------------------------
 * Soportes del proveedor: RUT, camara de comercio, contratos (spec 004, HU-20, FR-002).
 * Tabla `documentos_proveedor`: se guarda la referencia al archivo, no el archivo.
 */

const db = require('../config/database');
const { DocumentoProveedor } = require('../models/DocumentoProveedor');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_PROVEEDOR: R, BITACORA } = require('../utils/constants');
const proveedorService = () => require('./proveedor.service'); // carga perezosa: proveedor.service depende de este

class DocumentoProveedorService {
  /** HU-20 esc. 2 · FR-002: asocia un soporte (PDF, JPG o PNG de maximo 5 MB). */
  async agregar(idProveedor, datosCrudos, autor) {
    const d = datosCrudos ?? {};
    const nombreArchivo = typeof d.nombreArchivo === 'string' ? formato.limpiarTexto(d.nombreArchivo) : d.nombreArchivo;
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', d.tipo, R.TIPOS_SOPORTE);
    e.exigirTexto('url', d.url, { maximo: 255, patron: /^https?:\/\/\S+$/, ejemplo: 'https://...' });
    e.exigirTexto('nombreArchivo', nombreArchivo, { maximo: 150 });
    e.exigirEntero('tamanoBytes', d.tamanoBytes, { minimo: 1 });
    if (!e.tieneError('nombreArchivo') && !R.FORMATOS_SOPORTE.includes(DocumentoProveedor.formatoDe(nombreArchivo))) {
      e.agregar('nombreArchivo', MENSAJES.PROVEEDOR.FORMATO_SOPORTE);
    }
    e.lanzarSiHay();

    const documento = new DocumentoProveedor({
      idProveedor,
      tipo: d.tipo,
      url: d.url,
      nombreArchivo,
      formato: DocumentoProveedor.formatoDe(nombreArchivo),
      tamanoBytes: d.tamanoBytes,
      idUsuario: autor.id
    });
    if (documento.excedeTamano()) {
      throw AppError.validacion(MENSAJES.PROVEEDOR.TAMANO_MAXIMO, [{ campo: 'tamanoBytes', mensaje: MENSAJES.PROVEEDOR.TAMANO_MAXIMO }]);
    }

    await db.conTransaccion(async (conexion) => {
      await proveedorService().obtenerParaEditar(conexion, idProveedor);
      const f = documento.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO documentos_proveedor (id_proveedor, tipo, url, nombre_archivo, formato, tamano_bytes, id_usuario, fecha_carga)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [f.id_proveedor, f.tipo, f.url, f.nombre_archivo, f.formato, f.tamano_bytes, f.id_usuario, f.fecha_carga]
      );
      documento.id = r.insertId;
      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_PROVEEDORES,
        accion: BITACORA.ADJUNTAR_DOCUMENTO,
        entidad: BITACORA.ENTIDAD_PROVEEDOR,
        idEntidad: idProveedor,
        valorNuevo: documento.toJSON()
      });
    });
    return documento;
  }
}

module.exports = new DocumentoProveedorService();
