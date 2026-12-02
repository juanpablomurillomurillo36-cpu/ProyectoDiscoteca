/**
 * models/MovimientoPuntos.js
 * ---------------------------------------------------------------------
 * Kardex de puntos (spec 019, FR-004, FR-008). Tabla `movimientos_puntos`.
 * puntos con signo: + acumulacion / ajuste positivo, - canje / reversion.
 */

const fechas = require('../utils/fechas');

class MovimientoPuntos {
  static TIPOS = Object.freeze(['acumulacion', 'canje', 'reversion', 'ajuste']);

  #id;
  #idCliente;
  #tipo;
  #puntos;
  #saldoResultante;
  #descripcion;
  #idVenta;
  #comprobanteVenta;
  #idIngreso;
  #nocheIngreso;
  #idRecompensa;
  #nombreRecompensa;
  #idUsuario;
  #fecha;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idCliente = Number(d.idCliente);
    this.#tipo = d.tipo;
    this.#puntos = Number(d.puntos);
    this.#saldoResultante = Number(d.saldoResultante);
    this.#descripcion = d.descripcion ?? null;
    this.#idVenta = d.idVenta ?? null;
    this.#comprobanteVenta = d.comprobanteVenta ?? null;
    this.#idIngreso = d.idIngreso ?? null;
    this.#nocheIngreso = d.nocheIngreso ?? null;
    this.#idRecompensa = d.idRecompensa ?? null;
    this.#nombreRecompensa = d.nombreRecompensa ?? null;
    this.#idUsuario = d.idUsuario ?? null;
    this.#fecha = d.fecha ?? new Date();
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get puntos() {
    return this.#puntos;
  }

  get saldoResultante() {
    return this.#saldoResultante;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new MovimientoPuntos({
      id: fila.id_movimiento,
      idCliente: fila.id_cliente,
      tipo: fila.tipo,
      puntos: fila.puntos,
      saldoResultante: fila.saldo_resultante,
      descripcion: fila.descripcion,
      idVenta: fila.id_venta,
      comprobanteVenta: fila.comprobante_no ?? null,
      idIngreso: fila.id_ingreso,
      nocheIngreso: fila.noche_ingreso,
      idRecompensa: fila.id_recompensa,
      nombreRecompensa: fila.nombre_recompensa ?? null,
      idUsuario: fila.id_usuario,
      fecha: fila.fecha
    });
  }

  aFilaBaseDatos() {
    return {
      id_cliente: this.#idCliente,
      tipo: this.#tipo,
      puntos: this.#puntos,
      saldo_resultante: this.#saldoResultante,
      descripcion: this.#descripcion,
      id_venta: this.#idVenta,
      id_ingreso: this.#idIngreso,
      noche_ingreso: this.#nocheIngreso ? fechas.aFechaISO(this.#nocheIngreso) : null,
      id_recompensa: this.#idRecompensa,
      id_usuario: this.#idUsuario,
      fecha: fechas.aFechaHoraMySQL(this.#fecha)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idCliente: this.#idCliente,
      tipo: this.#tipo,
      puntos: this.#puntos,
      saldoResultante: this.#saldoResultante,
      descripcion: this.#descripcion,
      venta: this.#idVenta === null ? null : { id: this.#idVenta, numeroComprobante: this.#comprobanteVenta },
      idIngreso: this.#idIngreso,
      recompensa: this.#idRecompensa === null ? null : { id: this.#idRecompensa, nombre: this.#nombreRecompensa },
      idUsuario: this.#idUsuario,
      fecha: fechas.aFechaHoraISO(this.#fecha)
    };
  }
}

module.exports = { MovimientoPuntos };
