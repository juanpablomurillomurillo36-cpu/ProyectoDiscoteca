/**
 * models/DocumentoProveedor.js
 * ---------------------------------------------------------------------
 * Soporte del proveedor (spec 004, FR-002). Tabla `documentos_proveedor`.
 * Se guarda la referencia al archivo (url) con su nombre, formato y tamano;
 * la carga binaria queda fuera de la API (decision del equipo: solo JSON).
 */

const fechas = require('../utils/fechas');
const { REGLAS_PROVEEDOR } = require('../utils/constants');

class DocumentoProveedor {
  #id;
  #idProveedor;
  #tipo;
  #url;
  #nombreArchivo;
  #formato;
  #tamanoBytes;
  #idUsuario;
  #fechaCarga;

  constructor({ id = null, idProveedor, tipo, url, nombreArchivo, formato, tamanoBytes, idUsuario = null, fechaCarga = new Date() }) {
    this.#id = id;
    this.#idProveedor = idProveedor;
    this.#tipo = tipo;
    this.#url = url;
    this.#nombreArchivo = nombreArchivo;
    this.#formato = formato;
    this.#tamanoBytes = Number(tamanoBytes);
    this.#idUsuario = idUsuario;
    this.#fechaCarga = fechaCarga;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get tipo() {
    return this.#tipo;
  }

  /** Caso limite de la spec: maximo 5 MB. */
  excedeTamano() {
    return this.#tamanoBytes > REGLAS_PROVEEDOR.TAMANO_MAXIMO_BYTES;
  }

  /** "rut.PDF" -> "pdf"; "foto.jpeg" -> "jpg". */
  static formatoDe(nombreArchivo) {
    const extension = String(nombreArchivo ?? '').split('.').pop().toLowerCase();
    return extension === 'jpeg' ? 'jpg' : extension;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new DocumentoProveedor({
      id: fila.id_documento,
      idProveedor: fila.id_proveedor,
      tipo: fila.tipo,
      url: fila.url,
      nombreArchivo: fila.nombre_archivo,
      formato: fila.formato,
      tamanoBytes: fila.tamano_bytes,
      idUsuario: fila.id_usuario,
      fechaCarga: fila.fecha_carga
    });
  }

  aFilaBaseDatos() {
    return {
      id_proveedor: this.#idProveedor,
      tipo: this.#tipo,
      url: this.#url,
      nombre_archivo: this.#nombreArchivo,
      formato: this.#formato,
      tamano_bytes: this.#tamanoBytes,
      id_usuario: this.#idUsuario,
      fecha_carga: fechas.aFechaHoraMySQL(this.#fechaCarga)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idProveedor: this.#idProveedor,
      tipo: this.#tipo,
      url: this.#url,
      nombreArchivo: this.#nombreArchivo,
      formato: this.#formato,
      tamanoBytes: this.#tamanoBytes,
      fechaCarga: fechas.aFechaHoraISO(this.#fechaCarga)
    };
  }
}

module.exports = { DocumentoProveedor };
