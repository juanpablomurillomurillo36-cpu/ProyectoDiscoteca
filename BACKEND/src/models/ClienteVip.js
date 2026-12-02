/**
 * models/ClienteVip.js
 * ---------------------------------------------------------------------
 * Condicion VIP de un cliente (spec 008, FR-001, RN-14). Tabla `clientes_vip`.
 */

const fechas = require('../utils/fechas');
const { NivelVip } = require('./NivelVip');
const { ESTADO } = require('../utils/constants');

class ClienteVip {
  #id;
  #idCliente;
  #cliente; // resumen del cliente { id, nombreCompleto, numeroDocumento, correo, telefono, estado }
  #nivel; // NivelVip
  #fechaInicio;
  #fechaFin;
  #estado;
  #motivoEstado;
  #observaciones;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idCliente = Number(d.idCliente);
    this.#cliente = d.cliente ?? null;
    this.#nivel = d.nivel ?? null;
    this.#fechaInicio = d.fechaInicio;
    this.#fechaFin = d.fechaFin ?? null;
    this.#estado = d.estado ?? ESTADO.ACTIVO;
    this.#motivoEstado = d.motivoEstado ?? null;
    this.#observaciones = d.observaciones ?? null;
    this.#fechaCreacion = d.fechaCreacion ?? null;
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
  }

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get nivel() {
    return this.#nivel;
  }

  set nivel(nivel) {
    this.#nivel = nivel;
  }

  get fechaInicio() {
    return fechas.aFechaISO(this.#fechaInicio);
  }

  set fechaInicio(v) {
    this.#fechaInicio = v;
  }

  get fechaFin() {
    return fechas.aFechaISO(this.#fechaFin);
  }

  set fechaFin(v) {
    this.#fechaFin = v;
  }

  get observaciones() {
    return this.#observaciones;
  }

  set observaciones(v) {
    this.#observaciones = v;
  }

  get estado() {
    return this.#estado;
  }

  estaActiva() {
    return this.#estado === ESTADO.ACTIVO;
  }

  /** Caso limite: fecha de fin vencida. */
  estaVencida(hoy = fechas.hoyISO()) {
    return this.fechaFin !== null && this.fechaFin < hoy;
  }

  /** RN-14: al inactivar se registra la razon y se pierden los beneficios. */
  cambiarEstado(estado, motivo = null) {
    this.#estado = estado;
    this.#motivoEstado = motivo;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  aInstantanea() {
    return {
      idCliente: this.#idCliente,
      idNivel: this.#nivel?.id ?? null,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      estado: this.#estado,
      motivoEstado: this.#motivoEstado,
      observaciones: this.#observaciones
    };
  }

  /** Fila con las columnas de clientes_vip, el nivel prefijado "n_" y datos del cliente "c_". */
  static desdeFila(fila) {
    if (!fila) return null;
    return new ClienteVip({
      id: fila.id_cliente_vip,
      idCliente: fila.id_cliente,
      cliente: fila.c_documento
        ? {
            id: fila.id_cliente,
            nombreCompleto: [fila.c_primer_nombre, fila.c_segundo_nombre, fila.c_primer_apellido, fila.c_segundo_apellido].filter(Boolean).join(' '),
            numeroDocumento: fila.c_documento,
            correo: fila.c_email,
            telefono: fila.c_telefono,
            estado: fila.c_estado
          }
        : null,
      nivel: NivelVip.desdeFila(fila, 'n_'),
      fechaInicio: fila.fecha_inicio,
      fechaFin: fila.fecha_fin,
      estado: fila.estado,
      motivoEstado: fila.motivo_estado,
      observaciones: fila.observaciones,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      id_cliente: this.#idCliente,
      id_nivel: this.#nivel?.id ?? null,
      fecha_inicio: this.fechaInicio,
      fecha_fin: this.fechaFin,
      estado: this.#estado,
      motivo_estado: this.#motivoEstado,
      observaciones: this.#observaciones,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    const nivel = this.#nivel?.toJSON() ?? null;
    return {
      id: this.#id,
      idCliente: this.#idCliente,
      cliente: this.#cliente,
      nivel: nivel === null ? null : { id: nivel.id, nombre: nivel.nombre },
      beneficios: this.#nivel === null ? null : { ...this.#nivel.aBeneficios(), descripcion: this.#nivel.beneficios },
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      estado: this.#estado,
      motivoEstado: this.#motivoEstado,
      observaciones: this.#observaciones,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { ClienteVip };
