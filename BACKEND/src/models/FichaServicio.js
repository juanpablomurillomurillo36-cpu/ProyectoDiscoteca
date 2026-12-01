/**
 * models/FichaServicio.js
 * ---------------------------------------------------------------------
 * Servicio requerido por una ficha tecnica (spec 014, HU-97, FR-015).
 * Tabla `ficha_servicio`, llave (id_ficha_tecnica, id_servicio).
 *   registrado: el servicio ya se confirmo (la ficha solo se completa con todos registrados).
 */

class FichaServicio {
  #idFichaTecnica;
  #idServicio;
  #cantidad;
  #registrado;

  constructor({ idFichaTecnica, idServicio, cantidad, registrado = false }) {
    this.#idFichaTecnica = Number(idFichaTecnica);
    this.#idServicio = Number(idServicio);
    this.#cantidad = Number(cantidad);
    this.#registrado = Boolean(registrado);
  }

  get idFichaTecnica() {
    return this.#idFichaTecnica;
  }

  get idServicio() {
    return this.#idServicio;
  }

  get registrado() {
    return this.#registrado;
  }

  marcarRegistrado(registrado) {
    this.#registrado = Boolean(registrado);
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new FichaServicio({
      idFichaTecnica: fila.id_ficha_tecnica,
      idServicio: fila.id_servicio,
      cantidad: fila.cantidad_requerida,
      registrado: Number(fila.registrado) === 1
    });
  }

  aFilaBaseDatos() {
    return {
      id_ficha_tecnica: this.#idFichaTecnica,
      id_servicio: this.#idServicio,
      cantidad_requerida: this.#cantidad,
      registrado: this.#registrado ? 1 : 0
    };
  }
}

module.exports = { FichaServicio };
