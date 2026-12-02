/**
 * models/ConfigCumpleanos.js
 * ---------------------------------------------------------------------
 * Felicitacion de cumpleanos (spec 018, HU-128, FR-005, FR-006).
 * Tabla `config_cumpleanos`: una sola fila (id_config = 1).
 */

const fechas = require('../utils/fechas');

const ID_CONFIG = 1;
const HORA_DEFECTO = '10:00';

class ConfigCumpleanos {
  #activo;
  #hora;
  #idPlantilla;
  #cupon;
  #beneficio;
  #ultimoProceso;
  #fechaActualizacion;

  constructor({ activo = true, hora = HORA_DEFECTO, idPlantilla = null, cupon = null, beneficio = null, ultimoProceso = null, fechaActualizacion = null } = {}) {
    this.#activo = Boolean(activo);
    this.#hora = hora;
    this.#idPlantilla = idPlantilla;
    this.#cupon = cupon;
    this.#beneficio = beneficio;
    this.#ultimoProceso = ultimoProceso;
    this.#fechaActualizacion = fechaActualizacion;
  }

  get activo() {
    return this.#activo;
  }

  get hora() {
    return this.#hora;
  }

  get idPlantilla() {
    return this.#idPlantilla;
  }

  get cupon() {
    return this.#cupon;
  }

  get beneficio() {
    return this.#beneficio;
  }

  get ultimoProceso() {
    return this.#ultimoProceso;
  }

  /** Solo cambia los campos que llegaron. */
  aplicarCambios(cambios, fecha = new Date()) {
    if (Object.hasOwn(cambios, 'activo')) this.#activo = Boolean(cambios.activo);
    if (Object.hasOwn(cambios, 'hora')) this.#hora = cambios.hora;
    if (Object.hasOwn(cambios, 'idPlantilla')) this.#idPlantilla = cambios.idPlantilla;
    if (Object.hasOwn(cambios, 'cupon')) this.#cupon = cambios.cupon;
    if (Object.hasOwn(cambios, 'beneficio')) this.#beneficio = cambios.beneficio;
    this.#fechaActualizacion = fecha;
  }

  /** El proceso diario corre una sola vez por fecha. */
  registrarProceso(fechaISO) {
    this.#ultimoProceso = fechaISO;
  }

  /** Sin fila se usan los valores por defecto. */
  static desdeFila(fila) {
    if (!fila) return new ConfigCumpleanos();
    return new ConfigCumpleanos({
      activo: Number(fila.activo) === 1,
      hora: String(fila.hora).slice(0, 5),
      idPlantilla: fila.id_plantilla ?? null,
      cupon: fila.cupon ?? null,
      beneficio: fila.beneficio ?? null,
      ultimoProceso: fila.ultimo_proceso ? fechas.aFechaISO(fila.ultimo_proceso) : null,
      fechaActualizacion: fila.fecha_actualizacion ?? null
    });
  }

  aFilaBaseDatos() {
    return {
      id_config: ID_CONFIG,
      activo: this.#activo ? 1 : 0,
      hora: `${this.#hora}:00`.slice(0, 8),
      id_plantilla: this.#idPlantilla,
      cupon: this.#cupon,
      beneficio: this.#beneficio,
      ultimo_proceso: this.#ultimoProceso,
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      activo: this.#activo,
      hora: this.#hora,
      idPlantilla: this.#idPlantilla,
      cupon: this.#cupon,
      beneficio: this.#beneficio,
      ultimoProceso: this.#ultimoProceso
    };
  }
}

module.exports = { ConfigCumpleanos };
