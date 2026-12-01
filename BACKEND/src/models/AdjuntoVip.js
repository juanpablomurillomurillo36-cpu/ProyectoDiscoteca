/**
 * models/AdjuntoVip.js
 * ---------------------------------------------------------------------
 * Soporte documental (008, FR-001: documentos de la condicion VIP). Tabla `adjuntos_vip`. Se guarda la referencia
 * al archivo (url), no el archivo.
 */

const fechas = require('../utils/fechas');

class AdjuntoVip {
  #id;
  #idClienteVip;
  #url;
  #nombreArchivo;
  #formato;
  #tamanoBytes;
  #fechaCarga;

  constructor({ id = null, idClienteVip, url, nombreArchivo, formato, tamanoBytes, fechaCarga = new Date() }) {
    this.#id = id;
    this.#idClienteVip = idClienteVip;
    this.#url = url;
    this.#nombreArchivo = nombreArchivo;
    this.#formato = formato;
    this.#tamanoBytes = Number(tamanoBytes);
    this.#fechaCarga = fechaCarga;
  }

  /** Crea el adjunto a partir del soporte ya validado (utils/soportes). */
  static desdeSoporte(idClienteVip, soporte) {
    return new AdjuntoVip({ idClienteVip, url: soporte.url, nombreArchivo: soporte.nombreArchivo, formato: soporte.formato, tamanoBytes: soporte.tamanoBytes });
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idClienteVip() {
    return this.#idClienteVip;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new AdjuntoVip({
      id: fila.id_adjunto,
      idClienteVip: fila.id_cliente_vip,
      url: fila.url,
      nombreArchivo: fila.nombre,
      formato: fila.formato,
      tamanoBytes: fila.tamano_bytes,
      fechaCarga: fila.fecha_carga
    });
  }

  aFilaBaseDatos() {
    return {
      id_cliente_vip: this.#idClienteVip,
      url: this.#url,
      nombre: this.#nombreArchivo,
      formato: this.#formato,
      tamano_bytes: this.#tamanoBytes,
      fecha_carga: fechas.aFechaHoraMySQL(this.#fechaCarga)
    };
  }
}

module.exports = { AdjuntoVip };
