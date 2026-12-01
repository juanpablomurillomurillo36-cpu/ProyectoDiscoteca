/**
 * models/ConfigAlertasStock.js
 * ---------------------------------------------------------------------
 * Destinatarios y frecuencia de las alertas de stock minimo
 * (spec 005, HU-32, FR-011). Tabla `config_alertas_stock`: una sola fila.
 */

const fechas = require('../utils/fechas');

const ID_CONFIG = 1;

class ConfigAlertasStock {
  #correos;
  #frecuencia;
  #activa;
  #ultimoEnvio;
  #fechaActualizacion;

  constructor({ correos = [], frecuencia = 'inmediata', activa = false, ultimoEnvio = null, fechaActualizacion = null } = {}) {
    this.#correos = [...correos];
    this.#frecuencia = frecuencia;
    this.#activa = Boolean(activa);
    this.#ultimoEnvio = ultimoEnvio;
    this.#fechaActualizacion = fechaActualizacion;
  }

  get correos() {
    return [...this.#correos];
  }

  get frecuencia() {
    return this.#frecuencia;
  }

  get activa() {
    return this.#activa;
  }

  get ultimoEnvio() {
    return this.#ultimoEnvio;
  }

  get fechaActualizacion() {
    return this.#fechaActualizacion;
  }

  actualizar({ correos, frecuencia, activa }, fecha = new Date()) {
    this.#correos = [...correos];
    this.#frecuencia = frecuencia;
    this.#activa = Boolean(activa);
    this.#fechaActualizacion = fecha;
  }

  /** HU-32 esc. 2: marca el periodo como atendido. */
  registrarEnvio(fecha = new Date()) {
    this.#ultimoEnvio = fecha;
  }

  aInstantanea() {
    return { correos: this.correos, frecuencia: this.#frecuencia, activa: this.#activa };
  }

  /** Sin fila: alertas inactivas y sin destinatarios. */
  static desdeFila(fila) {
    if (!fila) return new ConfigAlertasStock();
    return new ConfigAlertasStock({
      correos: String(fila.correos ?? '').split(',').filter(Boolean),
      frecuencia: fila.frecuencia ?? 'inmediata',
      activa: Number(fila.activa) === 1,
      ultimoEnvio: fila.ultimo_envio ?? null,
      fechaActualizacion: fila.fecha_actualizacion ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      id_config: ID_CONFIG,
      correos: this.#correos.join(','),
      frecuencia: this.#frecuencia,
      activa: this.#activa ? 1 : 0,
      ultimo_envio: this.#ultimoEnvio === null ? null : fechas.aFechaHoraMySQL(this.#ultimoEnvio),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }
}

module.exports = { ConfigAlertasStock };
