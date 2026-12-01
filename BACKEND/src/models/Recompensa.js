/**
 * models/Recompensa.js
 * ---------------------------------------------------------------------
 * Recompensa canjeable (spec 019, FR-002). Tabla `recompensas`.
 * stock NULL = ilimitado; 0 = agotada (HU-134 esc. 2).
 */

const fechas = require('../utils/fechas');

class Recompensa {
  static TIPOS = Object.freeze(['descuento', 'producto_gratis', 'entrada_gratis']);
  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'descripcion', 'tipo', 'puntosRequeridos', 'idProducto', 'valorDescuento', 'stock', 'estado']);

  #id;
  #nombre;
  #descripcion;
  #tipo;
  #puntosRequeridos;
  #idProducto;
  #nombreProducto;
  #valorDescuento;
  #stock;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#descripcion = d.descripcion ?? null;
    this.#tipo = d.tipo;
    this.#puntosRequeridos = Number(d.puntosRequeridos);
    this.#idProducto = d.idProducto ?? null;
    this.#nombreProducto = d.nombreProducto ?? null;
    this.#valorDescuento = d.valorDescuento === null || d.valorDescuento === undefined ? null : Number(d.valorDescuento);
    this.#stock = d.stock === null || d.stock === undefined ? null : Number(d.stock);
    this.#estado = d.estado ?? 'activa';
    this.#fechaCreacion = d.fechaCreacion ?? new Date();
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get nombre() {
    return this.#nombre;
  }

  get tipo() {
    return this.#tipo;
  }

  get puntosRequeridos() {
    return this.#puntosRequeridos;
  }

  get idProducto() {
    return this.#idProducto;
  }

  get valorDescuento() {
    return this.#valorDescuento;
  }

  get stock() {
    return this.#stock;
  }

  estaActiva() {
    return this.#estado === 'activa';
  }

  /** RN-39: activa y con disponibilidad. */
  estaDisponible() {
    return this.estaActiva() && (this.#stock === null || this.#stock > 0);
  }

  /** RN-39: un canje consume una unidad (las recompensas sin stock son ilimitadas). */
  descontarStock(fecha = new Date()) {
    if (this.#stock === null) return;
    this.#stock -= 1;
    this.#fechaActualizacion = fecha;
  }

  aplicarCambios(cambios) {
    if (Object.hasOwn(cambios, 'nombre')) this.#nombre = cambios.nombre;
    if (Object.hasOwn(cambios, 'descripcion')) this.#descripcion = cambios.descripcion;
    if (Object.hasOwn(cambios, 'tipo')) this.#tipo = cambios.tipo;
    if (Object.hasOwn(cambios, 'puntosRequeridos')) this.#puntosRequeridos = Number(cambios.puntosRequeridos);
    if (Object.hasOwn(cambios, 'idProducto')) this.#idProducto = cambios.idProducto;
    if (Object.hasOwn(cambios, 'valorDescuento')) this.#valorDescuento = cambios.valorDescuento === null ? null : Number(cambios.valorDescuento);
    if (Object.hasOwn(cambios, 'stock')) this.#stock = cambios.stock === null ? null : Number(cambios.stock);
    if (Object.hasOwn(cambios, 'estado')) this.#estado = cambios.estado;
    this.#fechaActualizacion = new Date();
  }

  aInstantanea() {
    return { nombre: this.#nombre, tipo: this.#tipo, puntosRequeridos: this.#puntosRequeridos, stock: this.#stock, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Recompensa({
      id: fila.id_recompensa,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      tipo: fila.tipo,
      puntosRequeridos: fila.puntos_requeridos,
      idProducto: fila.id_producto,
      nombreProducto: fila.nombre_producto ?? null,
      valorDescuento: fila.valor_descuento,
      stock: fila.stock,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      tipo: this.#tipo,
      puntos_requeridos: this.#puntosRequeridos,
      id_producto: this.#idProducto,
      valor_descuento: this.#valorDescuento === null ? null : this.#valorDescuento.toFixed(2),
      stock: this.#stock,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion),
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  /** saldo opcional: marca si el cliente la alcanza (HU-139). */
  toJSON(saldo = null) {
    return {
      id: this.#id,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      tipo: this.#tipo,
      puntosRequeridos: this.#puntosRequeridos,
      producto: this.#idProducto === null ? null : { id: this.#idProducto, nombre: this.#nombreProducto },
      valorDescuento: this.#valorDescuento,
      stock: this.#stock,
      disponible: this.estaDisponible(),
      ...(saldo === null ? {} : { alcanzable: this.estaDisponible() && saldo >= this.#puntosRequeridos, faltan: Math.max(0, this.#puntosRequeridos - saldo) }),
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Recompensa };
