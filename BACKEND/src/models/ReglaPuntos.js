/**
 * models/ReglaPuntos.js
 * ---------------------------------------------------------------------
 * Regla de acumulacion (spec 019, FR-001). Tabla `reglas_puntos`.
 *   por_valor     puntos por cada `valor_base` pesos de consumo (general)
 *   por_producto  puntos por unidad vendida del producto (prevalece sobre por_valor)
 *   por_servicio  puntos por unidad vendida del servicio (prevalece sobre por_valor)
 *   por_ingreso   puntos por ingreso, una vez por noche
 */

const fechas = require('../utils/fechas');

class ReglaPuntos {
  static TIPOS = Object.freeze(['por_valor', 'por_producto', 'por_servicio', 'por_ingreso']);
  static CAMPOS_EDITABLES = Object.freeze(['valorBase', 'puntos', 'estado']);

  #id;
  #tipo;
  #idProducto;
  #nombreProducto;
  #idServicio;
  #nombreServicio;
  #valorBase;
  #puntos;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#tipo = d.tipo;
    this.#idProducto = d.idProducto ?? null;
    this.#nombreProducto = d.nombreProducto ?? null;
    this.#idServicio = d.idServicio ?? null;
    this.#nombreServicio = d.nombreServicio ?? null;
    this.#valorBase = d.valorBase === null || d.valorBase === undefined ? null : Number(d.valorBase);
    this.#puntos = Number(d.puntos);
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

  get tipo() {
    return this.#tipo;
  }

  get idProducto() {
    return this.#idProducto;
  }

  get idServicio() {
    return this.#idServicio;
  }

  get valorBase() {
    return this.#valorBase;
  }

  get puntos() {
    return this.#puntos;
  }

  estaActiva() {
    return this.#estado === 'activa';
  }

  aplicarCambios(cambios) {
    if (Object.hasOwn(cambios, 'valorBase')) this.#valorBase = Number(cambios.valorBase);
    if (Object.hasOwn(cambios, 'puntos')) this.#puntos = Number(cambios.puntos);
    if (Object.hasOwn(cambios, 'estado')) this.#estado = cambios.estado;
    this.#fechaActualizacion = new Date();
  }

  aInstantanea() {
    return { tipo: this.#tipo, idProducto: this.#idProducto, idServicio: this.#idServicio, valorBase: this.#valorBase, puntos: this.#puntos, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new ReglaPuntos({
      id: fila.id_regla,
      tipo: fila.tipo,
      idProducto: fila.id_producto,
      nombreProducto: fila.nombre_producto ?? null,
      idServicio: fila.id_servicio,
      nombreServicio: fila.nombre_servicio ?? null,
      valorBase: fila.valor_base,
      puntos: fila.puntos,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo: this.#tipo,
      id_producto: this.#idProducto,
      id_servicio: this.#idServicio,
      valor_base: this.#valorBase === null ? null : this.#valorBase.toFixed(2),
      puntos: this.#puntos,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion),
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  /** Texto legible de la regla para la pantalla «Puntos › Reglas». */
  descripcion() {
    if (this.#tipo === 'por_valor') return `${this.#puntos} punto(s) por cada $ ${Number(this.#valorBase).toLocaleString('es-CO')} de consumo`;
    if (this.#tipo === 'por_ingreso') return `${this.#puntos} punto(s) por ingreso (una vez por noche)`;
    if (this.#tipo === 'por_producto') return `${this.#puntos} punto(s) por unidad de ${this.#nombreProducto ?? `producto ${this.#idProducto}`}`;
    return `${this.#puntos} punto(s) por unidad de ${this.#nombreServicio ?? `servicio ${this.#idServicio}`}`;
  }

  toJSON() {
    return {
      id: this.#id,
      tipo: this.#tipo,
      producto: this.#idProducto === null ? null : { id: this.#idProducto, nombre: this.#nombreProducto },
      servicio: this.#idServicio === null ? null : { id: this.#idServicio, nombre: this.#nombreServicio },
      valorBase: this.#valorBase,
      puntos: this.#puntos,
      descripcion: this.descripcion(),
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { ReglaPuntos };
