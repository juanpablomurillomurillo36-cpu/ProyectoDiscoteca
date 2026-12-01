/**
 * models/Compra.js
 * ---------------------------------------------------------------------
 * Entidad Compra (spec 006). Tabla `compras`.
 *
 *   columna BD          <->  propiedad API
 *   id_compra                id
 *   numero                   numero          (C-000001, consecutivo)
 *   fecha_compra             fechaCompra     (AAAA-MM-DD, <= hoy)
 *   id_proveedor             proveedor: { id, razonSocial }
 *   descripcion              descripcion
 *   total                    total           (suma de subtotales)
 *   estado                   estado          (RN-10)
 *   id_usuario               idUsuario
 */

const fechas = require('../utils/fechas');
const { REGLAS_COMPRA: R } = require('../utils/constants');

class Compra {
  #id;
  #numero;
  #fechaCompra;
  #idProveedor;
  #razonSocialProveedor;
  #descripcion;
  #total;
  #estado;
  #idUsuario;
  #fechaCreacion;
  #fechaActualizacion;
  #detalles;
  #adjuntos;
  #historialEstados;

  constructor({
    id = null,
    numero = null,
    fechaCompra,
    idProveedor,
    razonSocialProveedor = null,
    descripcion = null,
    total = 0,
    estado = R.ESTADO.PENDIENTE,
    idUsuario = null,
    fechaCreacion = null,
    fechaActualizacion = null
  } = {}) {
    this.#id = id;
    this.#numero = numero;
    this.#fechaCompra = fechaCompra;
    this.#idProveedor = Number(idProveedor);
    this.#razonSocialProveedor = razonSocialProveedor;
    this.#descripcion = descripcion;
    this.#total = Number(total);
    this.#estado = estado;
    this.#idUsuario = idUsuario;
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
    this.#detalles = [];
    this.#adjuntos = null;
    this.#historialEstados = null;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get numero() {
    return this.#numero;
  }

  set numero(valor) {
    this.#numero = valor;
  }

  get fechaCompra() {
    return fechas.aFechaISO(this.#fechaCompra);
  }

  set fechaCompra(valor) {
    this.#fechaCompra = valor;
  }

  get idProveedor() {
    return this.#idProveedor;
  }

  set idProveedor(valor) {
    this.#idProveedor = Number(valor);
  }

  get descripcion() {
    return this.#descripcion;
  }

  set descripcion(valor) {
    this.#descripcion = valor;
  }

  get total() {
    return this.#total;
  }

  get estado() {
    return this.#estado;
  }

  get detalles() {
    return [...this.#detalles];
  }

  // ---------- Comportamiento de dominio ----------

  /** Numero consecutivo a partir del id. */
  static numeroPara(id) {
    return `C-${String(id).padStart(6, '0')}`;
  }

  asignarDetalles(detalles) {
    this.#detalles = [...detalles];
    this.#total = Math.round(this.#detalles.reduce((suma, d) => suma + d.subtotal, 0) * 100) / 100;
    return this;
  }

  /** RN-11 */
  esEditable() {
    return R.EDITABLES.includes(this.#estado);
  }

  /** RN-10: estados a los que puede pasar. */
  estadosSiguientes() {
    return [...R.TRANSICIONES[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES[this.#estado].includes(estado);
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  asignarAdjuntos(adjuntos) {
    this.#adjuntos = [...adjuntos];
    return this;
  }

  asignarHistorialEstados(historial) {
    this.#historialEstados = [...historial];
    return this;
  }

  aInstantanea() {
    return {
      fechaCompra: this.fechaCompra,
      idProveedor: this.#idProveedor,
      descripcion: this.#descripcion,
      total: this.#total,
      estado: this.#estado,
      productos: this.#detalles.map((d) => ({ idProducto: d.idProducto, cantidad: d.cantidad, costoUnitario: d.costoUnitario }))
    };
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    return new Compra({
      id: fila.id_compra,
      numero: fila.numero,
      fechaCompra: fila.fecha_compra,
      idProveedor: fila.id_proveedor,
      razonSocialProveedor: fila.razon_social ?? null,
      descripcion: fila.descripcion,
      total: fila.total,
      estado: fila.estado,
      idUsuario: fila.id_usuario,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      numero: this.#numero,
      fecha_compra: `${this.fechaCompra} 00:00:00`,
      id_proveedor: this.#idProveedor,
      descripcion: this.#descripcion,
      total: this.#total.toFixed(2),
      estado: this.#estado,
      id_usuario: this.#idUsuario,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const json = {
      id: this.#id,
      numero: this.#numero,
      fechaCompra: this.fechaCompra,
      proveedor: { id: this.#idProveedor, razonSocial: this.#razonSocialProveedor },
      descripcion: this.#descripcion,
      total: this.#total,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      editable: this.esEditable(),
      idUsuario: this.#idUsuario,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
    if (this.#detalles.length > 0) json.productos = this.#detalles.map((d) => d.toJSON());
    if (this.#adjuntos !== null) json.adjuntos = this.#adjuntos;
    if (this.#historialEstados !== null) json.historialEstados = this.#historialEstados;
    return json;
  }
}

module.exports = { Compra };
