/**
 * models/ConfigAforo.js
 * ---------------------------------------------------------------------
 * Aforo maximo y umbral de alerta de la discoteca (spec 009, HU-61, FR-012).
 * Tabla `config_aforo`: una sola fila (id_config = 1).
 */

const fechas = require('../utils/fechas');

const ID_CONFIG = 1;
const AFORO_DEFECTO = 300;
const UMBRAL_DEFECTO = 90;

class ConfigAforo {
  #aforoMaximo;
  #umbralAlerta;
  #fechaActualizacion;

  constructor({ aforoMaximo = AFORO_DEFECTO, umbralAlerta = UMBRAL_DEFECTO, fechaActualizacion = null } = {}) {
    this.#aforoMaximo = Number(aforoMaximo);
    this.#umbralAlerta = Number(umbralAlerta);
    this.#fechaActualizacion = fechaActualizacion;
  }

  get aforoMaximo() {
    return this.#aforoMaximo;
  }

  get umbralAlerta() {
    return this.#umbralAlerta;
  }

  get fechaActualizacion() {
    return this.#fechaActualizacion;
  }

  /** El umbral es opcional: si no llega se conserva el actual. */
  actualizar({ aforoMaximo, umbralAlerta }, fecha = new Date()) {
    this.#aforoMaximo = Number(aforoMaximo);
    if (umbralAlerta !== undefined && umbralAlerta !== null) this.#umbralAlerta = Number(umbralAlerta);
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return { aforoMaximo: this.#aforoMaximo, umbralAlerta: this.#umbralAlerta };
  }

  /** Sin fila se usan los valores por defecto. */
  static desdeFila(fila) {
    if (!fila) return new ConfigAforo();
    return new ConfigAforo({
      aforoMaximo: fila.aforo_maximo ?? AFORO_DEFECTO,
      umbralAlerta: fila.umbral_alerta ?? UMBRAL_DEFECTO,
      fechaActualizacion: fila.fecha_actualizacion ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      id_config: ID_CONFIG,
      aforo_maximo: this.#aforoMaximo,
      umbral_alerta: this.#umbralAlerta,
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }
}

module.exports = { ConfigAforo };
