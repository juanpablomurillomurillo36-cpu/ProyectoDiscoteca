/**
 * utils/CacheTTL.js
 * ---------------------------------------------------------------------
 * Cache en memoria con tiempo de vida (C5 / spec 021). Evita llamar a la
 * API externa en cada peticion: el estado del bot (getMe) y el chat de cada
 * correo se reutilizan durante `ttlMs`. Solo se guardan respuestas exitosas.
 * Es por proceso (suficiente para una instancia); con varias instancias se
 * reemplazaria por Redis sin cambiar a quien la usa.
 */

class CacheTTL {
  #ttlMs;
  #maximo;
  #entradas = new Map();
  #aciertos = 0;
  #fallos = 0;

  constructor({ ttlMs, maximo = 1000 }) {
    this.#ttlMs = ttlMs;
    this.#maximo = maximo;
  }

  get ttlMs() {
    return this.#ttlMs;
  }

  /** { valor, edadMs } o undefined si no esta o vencio. */
  leer(clave) {
    const entrada = this.#entradas.get(clave);
    if (!entrada) return undefined;
    const edadMs = Date.now() - entrada.guardadoEn;
    if (edadMs >= this.#ttlMs) {
      this.#entradas.delete(clave);
      return undefined;
    }
    return { valor: entrada.valor, edadMs };
  }

  guardar(clave, valor) {
    if (this.#entradas.size >= this.#maximo) this.#entradas.delete(this.#entradas.keys().next().value);
    this.#entradas.set(clave, { valor, guardadoEn: Date.now() });
    return valor;
  }

  /**
   * Devuelve el valor en cache o lo calcula (y lo guarda).
   * @returns {Promise<{ valor, enCache: boolean, edadSegundos: number }>}
   */
  async obtener(clave, calcular, { forzar = false } = {}) {
    const previa = forzar ? undefined : this.leer(clave);
    if (previa !== undefined) {
      this.#aciertos += 1;
      return { valor: previa.valor, enCache: true, edadSegundos: Math.floor(previa.edadMs / 1000) };
    }
    this.#fallos += 1;
    const valor = await calcular();
    this.guardar(clave, valor);
    return { valor, enCache: false, edadSegundos: 0 };
  }

  invalidar(clave = null) {
    if (clave === null) this.#entradas.clear();
    else this.#entradas.delete(clave);
  }

  estadisticas() {
    return { entradas: this.#entradas.size, aciertos: this.#aciertos, fallos: this.#fallos, ttlSegundos: Math.round(this.#ttlMs / 1000) };
  }
}

module.exports = CacheTTL;
