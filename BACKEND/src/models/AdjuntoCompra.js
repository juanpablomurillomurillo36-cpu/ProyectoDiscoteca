/**
 * models/AdjuntoCompra.js
 * ---------------------------------------------------------------------
 * Soporte documental (006, FR-002: facturas y soportes). Tabla `adjuntos_compra`. Se guarda la referencia
 * al archivo (url), no el archivo.
 */

const fechas = require('../utils/fechas');

class AdjuntoCompra {
  #id;
  #idCompra;
  #url;
  #nombreArchivo;
  #formato;
  #tamanoBytes;
  #idUsuario;
  #fechaCarga;

  constructor({ id = null, idCompra, url, nombreArchivo, formato, tamanoBytes, idUsuario = null, fechaCarga = new Date() }) {
    this.#id = id;
    this.#idCompra = idCompra;
    this.#url = url;
    this.#nombreArchivo = nombreArchivo;
    this.#formato = formato;
    this.#tamanoBytes = Number(tamanoBytes);
    this.#idUsuario = idUsuario;
    this.#fechaCarga = fechaCarga;
  }

  /** Crea el adjunto a partir del soporte ya validado (utils/soportes). */
  static desdeSoporte(idCompra, soporte, idUsuario = null) {
    return new AdjuntoCompra({ idCompra, url: soporte.url, nombreArchivo: soporte.nombreArchivo, formato: soporte.formato, tamanoBytes: soporte.tamanoBytes, idUsuario });
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idCompra() {
    return this.#idCompra;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new AdjuntoCompra({
      id: fila.id_adjunto,
      idCompra: fila.id_compra,
      url: fila.url,
      nombreArchivo: fila.nombre,
      formato: fila.formato,
      tamanoBytes: fila.tamano_bytes,
      idUsuario: fila.id_usuario,
      fechaCarga: fila.fecha_carga
    });
  }

  aFilaBaseDatos() {
    return {
      id_compra: this.#idCompra,
      url: this.#url,
      nombre: this.#nombreArchivo,
      formato: this.#formato,
      tamano_bytes: this.#tamanoBytes,
      id_usuario: this.#idUsuario,
      fecha_carga: fechas.aFechaHoraMySQL(this.#fechaCarga)
    };
  }
}

module.exports = { AdjuntoCompra };
