/**
 * models/Producto.js
 * ---------------------------------------------------------------------
 * Entidad Producto (spec 005). Tabla `productos`.
 *
 *   columna BD           <->  propiedad API
 *   id_producto               id
 *   codigo                    codigo           (unico)
 *   nombre, descripcion       nombre, descripcion
 *   tipo, unidad              tipo, unidad
 *   precio_venta              precioVenta
 *   costo_promedio            costoPromedio
 *   contiene_alcohol          contieneAlcohol
 *   stock_actual              existencia       (spec: stock)
 *   stock_minimo/maximo       stockMinimo, stockMaximo
 *   estado                    estado           (activo, inactivo, agotado)
 *   (calculado)               nivel            (rojo, amarillo, verde - HU-27)
 */

const fechas = require('../utils/fechas');
const { REGLAS_PRODUCTO: R } = require('../utils/constants');

class Producto {
  #id;
  #codigo;
  #nombre;
  #descripcion;
  #tipo;
  #unidad;
  #precioVenta;
  #costoPromedio;
  #contieneAlcohol;
  #existencia;
  #stockMinimo;
  #stockMaximo;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor({
    id = null,
    codigo,
    nombre,
    descripcion = null,
    tipo,
    unidad = 'unidad',
    precioVenta,
    costoPromedio = 0,
    contieneAlcohol = false,
    existencia = 0,
    stockMinimo = 0,
    stockMaximo = 0,
    estado = R.ESTADO.ACTIVO,
    fechaCreacion = null,
    fechaActualizacion = null
  } = {}) {
    this.#id = id;
    this.#codigo = codigo;
    this.#nombre = nombre;
    this.#descripcion = descripcion;
    this.#tipo = tipo;
    this.#unidad = unidad;
    this.#precioVenta = Number(precioVenta);
    this.#costoPromedio = Number(costoPromedio);
    this.#contieneAlcohol = Boolean(contieneAlcohol);
    this.#existencia = Number(existencia);
    this.#stockMinimo = Number(stockMinimo);
    this.#stockMaximo = Number(stockMaximo);
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
  }

  static CAMPOS_EDITABLES = Object.freeze(['codigo', 'nombre', 'descripcion', 'tipo', 'unidad', 'precioVenta', 'contieneAlcohol']);

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get codigo() {
    return this.#codigo;
  }

  set codigo(valor) {
    this.#codigo = valor;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = valor;
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(valor) {
    this.#descripcion = valor;
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(valor) {
    this.#tipo = valor;
  }

  get unidad() {
    return this.#unidad;
  }

  set unidad(valor) {
    this.#unidad = valor;
  }

  get precioVenta() {
    return this.#precioVenta;
  }

  set precioVenta(valor) {
    this.#precioVenta = Number(valor);
  }

  get costoPromedio() {
    return this.#costoPromedio;
  }

  get contieneAlcohol() {
    return this.#contieneAlcohol;
  }

  set contieneAlcohol(valor) {
    this.#contieneAlcohol = Boolean(valor);
  }

  get existencia() {
    return this.#existencia;
  }

  get stockMinimo() {
    return this.#stockMinimo;
  }

  get stockMaximo() {
    return this.#stockMaximo;
  }

  get estado() {
    return this.#estado;
  }

  // ---------- Comportamiento de dominio ----------

  /** RN-09: un producto inactivo o agotado no se vende. */
  estaDisponible() {
    return this.#estado === R.ESTADO.ACTIVO && this.#existencia > 0;
  }

  estaEnAlerta() {
    return this.#estado !== R.ESTADO.INACTIVO && this.#existencia <= this.#stockMinimo;
  }

  /** HU-27: rojo en o bajo el minimo, amarillo cerca del minimo, verde normal. */
  get nivel() {
    if (this.#existencia <= this.#stockMinimo) return 'rojo';
    const margen = Math.max(1, Math.ceil((this.#stockMaximo - this.#stockMinimo) * R.PORCENTAJE_CERCA_MINIMO));
    return this.#existencia <= this.#stockMinimo + margen ? 'amarillo' : 'verde';
  }

  /** RN-08 */
  static limitesValidos(minimo, maximo) {
    return Number(minimo) < Number(maximo);
  }

  definirLimites(minimo, maximo) {
    this.#stockMinimo = Number(minimo);
    this.#stockMaximo = Number(maximo);
  }

  /**
   * Aplica un movimiento con signo y ajusta el estado (RN-09):
   * existencia 0 -> agotado; agotado con existencia -> activo; inactivo se conserva.
   */
  aplicarMovimiento(cantidad) {
    this.#existencia += Number(cantidad);
    if (this.#estado === R.ESTADO.ACTIVO && this.#existencia === 0) this.#estado = R.ESTADO.AGOTADO;
    else if (this.#estado === R.ESTADO.AGOTADO && this.#existencia > 0) this.#estado = R.ESTADO.ACTIVO;
  }

  /** Costo promedio ponderado al recibir una compra (spec 006). */
  recalcularCostoPromedio(cantidadEntrante, costoUnitario) {
    // Sin costo conocido (0) el promedio arranca con el costo de esta compra.
    if (this.#costoPromedio === 0) {
      this.#costoPromedio = Math.round(Number(costoUnitario) * 100) / 100;
      return;
    }
    const anterior = Math.max(this.#existencia, 0);
    const total = anterior + Number(cantidadEntrante);
    if (total > 0) {
      this.#costoPromedio = Math.round(((anterior * this.#costoPromedio + Number(cantidadEntrante) * Number(costoUnitario)) / total) * 100) / 100;
    }
  }

  /** FR-007: solo activo <-> inactivo; al activar sin existencia queda agotado. */
  cambiarEstadoManual(estadoNuevo) {
    if (estadoNuevo === R.ESTADO.ACTIVO) this.#estado = this.#existencia > 0 ? R.ESTADO.ACTIVO : R.ESTADO.AGOTADO;
    else this.#estado = R.ESTADO.INACTIVO;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return {
      codigo: this.#codigo,
      nombre: this.#nombre,
      tipo: this.#tipo,
      precioVenta: this.#precioVenta,
      existencia: this.#existencia,
      stockMinimo: this.#stockMinimo,
      stockMaximo: this.#stockMaximo,
      estado: this.#estado
    };
  }

  aResumen() {
    return { id: this.#id, codigo: this.#codigo, nombre: this.#nombre, existencia: this.#existencia, stockMinimo: this.#stockMinimo };
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    return new Producto({
      id: fila.id_producto,
      codigo: fila.codigo,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      tipo: fila.tipo,
      unidad: fila.unidad,
      precioVenta: fila.precio_venta,
      costoPromedio: fila.costo_promedio,
      contieneAlcohol: Number(fila.contiene_alcohol) === 1,
      existencia: fila.stock_actual,
      stockMinimo: fila.stock_minimo,
      stockMaximo: fila.stock_maximo,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  static desdeJSON(datos = {}) {
    return new Producto({ ...datos, id: null, existencia: 0, costoPromedio: 0, estado: R.ESTADO.ACTIVO, fechaCreacion: new Date() });
  }

  aFilaBaseDatos() {
    return {
      codigo: this.#codigo,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      tipo: this.#tipo,
      unidad: this.#unidad,
      precio_venta: this.#precioVenta.toFixed(2),
      costo_promedio: this.#costoPromedio.toFixed(2),
      contiene_alcohol: this.#contieneAlcohol ? 1 : 0,
      stock_actual: this.#existencia,
      stock_minimo: this.#stockMinimo,
      stock_maximo: this.#stockMaximo,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      codigo: this.#codigo,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      tipo: this.#tipo,
      unidad: this.#unidad,
      precioVenta: this.#precioVenta,
      costoPromedio: this.#costoPromedio,
      contieneAlcohol: this.#contieneAlcohol,
      existencia: this.#existencia,
      stockMinimo: this.#stockMinimo,
      stockMaximo: this.#stockMaximo,
      estado: this.#estado,
      nivel: this.nivel,
      enAlerta: this.estaEnAlerta(),
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Producto };
