/**
 * models/NivelVip.js
 * ---------------------------------------------------------------------
 * Nivel de beneficios VIP (spec 008, FR-007). Tabla `niveles_vip`.
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class NivelVip {
  #id;
  #nombre;
  #descuentoReservas;
  #descuentoConsumo;
  #multiplicadorPuntos;
  #accesoPrioritario;
  #beneficios;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;
  #vipActivos;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#descuentoReservas = Number(d.descuentoReservas ?? 0);
    this.#descuentoConsumo = Number(d.descuentoConsumo ?? 0);
    this.#multiplicadorPuntos = Number(d.multiplicadorPuntos ?? 1);
    this.#accesoPrioritario = Boolean(d.accesoPrioritario);
    this.#beneficios = d.beneficios ?? null;
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
    this.#vipActivos = Number(d.vipActivos ?? 0);
  }

  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'descuentoReservas', 'descuentoConsumo', 'multiplicadorPuntos', 'accesoPrioritario', 'beneficios']);

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(v) {
    this.#nombre = v;
  }

  get descuentoReservas() {
    return this.#descuentoReservas;
  }

  set descuentoReservas(v) {
    this.#descuentoReservas = Number(v);
  }

  get descuentoConsumo() {
    return this.#descuentoConsumo;
  }

  set descuentoConsumo(v) {
    this.#descuentoConsumo = Number(v);
  }

  get multiplicadorPuntos() {
    return this.#multiplicadorPuntos;
  }

  set multiplicadorPuntos(v) {
    this.#multiplicadorPuntos = Number(v);
  }

  get accesoPrioritario() {
    return this.#accesoPrioritario;
  }

  set accesoPrioritario(v) {
    this.#accesoPrioritario = Boolean(v);
  }

  get beneficios() {
    return this.#beneficios;
  }

  set beneficios(v) {
    this.#beneficios = v;
  }

  get estado() {
    return this.#estado;
  }

  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  /** FR-008: lo que aplican reservas, ventas, puntos e ingreso. */
  aBeneficios() {
    return {
      esVip: true,
      nivel: { id: this.#id, nombre: this.#nombre },
      descuentoReservas: this.#descuentoReservas,
      descuentoConsumo: this.#descuentoConsumo,
      multiplicadorPuntos: this.#multiplicadorPuntos,
      accesoPrioritario: this.#accesoPrioritario
    };
  }

  aInstantanea() {
    const foto = {};
    for (const campo of NivelVip.CAMPOS_EDITABLES) foto[campo] = this[campo];
    foto.estado = this.#estado;
    return foto;
  }

  static desdeFila(fila, prefijo = '') {
    if (!fila) return null;
    const c = (nombre) => fila[`${prefijo}${nombre}`];
    return new NivelVip({
      id: c('id_nivel'),
      nombre: c('nombre'),
      descuentoReservas: c('descuento_reservas'),
      descuentoConsumo: c('descuento_consumo'),
      multiplicadorPuntos: c('multiplicador_puntos'),
      accesoPrioritario: Number(c('acceso_prioritario')) === 1,
      beneficios: c('beneficios'),
      estado: c('estado'),
      fechaCreacion: c('fecha_creacion'),
      fechaActualizacion: c('fecha_actualizacion'),
      vipActivos: fila.vip_activos
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      descuento_reservas: this.#descuentoReservas.toFixed(2),
      descuento_consumo: this.#descuentoConsumo.toFixed(2),
      multiplicador_puntos: this.#multiplicadorPuntos.toFixed(2),
      acceso_prioritario: this.#accesoPrioritario ? 1 : 0,
      beneficios: this.#beneficios,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      ...this.aInstantanea(),
      vipActivos: this.#vipActivos,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { NivelVip };
