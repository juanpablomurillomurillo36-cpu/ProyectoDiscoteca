/**
 * models/AdjuntoEvento.js
 * ---------------------------------------------------------------------
 * Soporte documental (014, FR-003: PDF, PPTX, JPG o PNG). Tabla `adjuntos_evento`. Se guarda la referencia
 * al archivo (url), no el archivo.
 */

const fechas = require('../utils/fechas');

class AdjuntoEvento {
  #id;
  #idEvento;
  #url;
  #nombreArchivo;
  #formato;
  #tamanoBytes;
  #fechaCarga;

  constructor({ id = null, idEvento, url, nombreArchivo, formato, tamanoBytes, fechaCarga = new Date() }) {
    this.#id = id;
    this.#idEvento = idEvento;
    this.#url = url;
    this.#nombreArchivo = nombreArchivo;
    this.#formato = formato;
    this.#tamanoBytes = Number(tamanoBytes);
    this.#fechaCarga = fechaCarga;
  }

  /** Crea el adjunto a partir del soporte ya validado (utils/soportes). */
  static desdeSoporte(idEvento, soporte) {
    return new AdjuntoEvento({ idEvento, url: soporte.url, nombreArchivo: soporte.nombreArchivo, formato: soporte.formato, tamanoBytes: soporte.tamanoBytes });
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idEvento() {
    return this.#idEvento;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new AdjuntoEvento({
      id: fila.id_adjunto,
      idEvento: fila.id_evento,
      url: fila.url,
      nombreArchivo: fila.nombre,
      formato: fila.formato,
      tamanoBytes: fila.tamano_bytes,
      fechaCarga: fila.fecha_carga
    });
  }

  aFilaBaseDatos() {
    return {
      id_evento: this.#idEvento,
      url: this.#url,
      nombre: this.#nombreArchivo,
      formato: this.#formato,
      tamano_bytes: this.#tamanoBytes,
      fecha_carga: fechas.aFechaHoraMySQL(this.#fechaCarga)
    };
  }
}

module.exports = { AdjuntoEvento };
