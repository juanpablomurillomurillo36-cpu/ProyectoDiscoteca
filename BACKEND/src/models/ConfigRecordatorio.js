/**
 * models/ConfigRecordatorio.js
 * ---------------------------------------------------------------------
 * Antelacion y plantilla de los recordatorios por tipo de actividad
 * (spec 015, HU-105, FR-008, FR-009). Tabla `config_recordatorios`,
 * una fila por tipo.
 */

const fechas = require('../utils/fechas');

const PLANTILLA_DEFECTO = '{{titulo}} - {{fecha}} {{hora}}';

class ConfigRecordatorio {
  #tipo;
  #horasAntelacion;
  #plantilla;
  #fechaActualizacion;

  /** plantilla null = conservar la que ya existe (o la de defecto si es nueva). */
  constructor({ tipo, horasAntelacion, plantilla = null, fechaActualizacion = new Date() }) {
    this.#tipo = tipo;
    this.#horasAntelacion = Number(horasAntelacion);
    this.#plantilla = plantilla;
    this.#fechaActualizacion = fechaActualizacion;
  }

  static get PLANTILLA_DEFECTO() {
    return PLANTILLA_DEFECTO;
  }

  get tipo() {
    return this.#tipo;
  }

  get horasAntelacion() {
    return this.#horasAntelacion;
  }

  get plantilla() {
    return this.#plantilla ?? PLANTILLA_DEFECTO;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new ConfigRecordatorio({
      tipo: fila.tipo,
      horasAntelacion: fila.horas_antelacion,
      plantilla: fila.plantilla,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo: this.#tipo,
      horas_antelacion: this.#horasAntelacion,
      plantilla: this.#plantilla,
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }
}

module.exports = { ConfigRecordatorio };
