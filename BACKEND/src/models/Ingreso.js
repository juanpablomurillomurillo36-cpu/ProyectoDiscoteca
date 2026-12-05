/**
 * models/Ingreso.js
 * ---------------------------------------------------------------------
 * Entrada o salida de un cliente (spec 009). Tabla `ingresos`.
 *
 *   columna BD           <->  propiedad API
 *   id_ingreso                id
 *   id_cliente                cliente: { id, nombreCompleto, numeroDocumento }
 *   tipo                      tipo            (entrada | salida)
 *   fecha + hora              fechaHora       (hora del servidor)
 *   noche_operacion           noche
 *   puerta_acceso             puerta
 *   metodo                    metodo          (qr | manual)
 *   prioritario               prioritario     (VIP con acceso prioritario, FR-008)
 *   validado_por              idUsuario       (empleado que registra)
 *   tipo_dispositivo          tipoDispositivo
 *   estado                    (siempre 'valido': los denegados van a intentos_fallidos)
 */

const fechas = require('../utils/fechas');
const { REGLAS_INGRESO: R } = require('../utils/constants');

class Ingreso {
  #id;
  #idCliente;
  #idPersona;
  #cliente;
  #tipo;
  #fechaHora;
  #noche;
  #puerta;
  #metodo;
  #prioritario;
  #idUsuario;
  #tipoDispositivo;
  #idReserva;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#idCliente = d.idCliente === null || d.idCliente === undefined ? null : Number(d.idCliente);
    this.#idPersona = d.idPersona === null || d.idPersona === undefined ? null : Number(d.idPersona);
    this.#cliente = d.cliente ?? null;
    this.#tipo = d.tipo ?? R.TIPO.ENTRADA;
    this.#fechaHora = d.fechaHora ?? new Date();
    this.#noche = d.noche ?? Ingreso.nocheDe(this.#fechaHora);
    this.#puerta = d.puerta ?? R.PUERTA_POR_DEFECTO;
    this.#metodo = d.metodo ?? R.METODO.QR;
    this.#prioritario = Boolean(d.prioritario);
    this.#idUsuario = d.idUsuario ?? null;
    this.#tipoDispositivo = d.tipoDispositivo ?? null;
    this.#idReserva = d.idReserva ?? null;
  }

  /** RN-23: la entrada que cumple una reserva confirmada queda asociada a ella. */
  asociarReserva(idReserva) {
    this.#idReserva = idReserva;
  }

  /** Noche de operacion: antes de la hora de corte pertenece a la noche anterior. */
  static nocheDe(fecha = new Date()) {
    const d = new Date(fecha);
    if (d.getHours() < R.HORA_CORTE_NOCHE) d.setDate(d.getDate() - 1);
    return fechas.aFechaISO(d);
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

  /** Persona del registro rapido (sin cuenta), 2026-12-05. */
  get idPersona() {
    return this.#idPersona;
  }

  get tipo() {
    return this.#tipo;
  }

  get noche() {
    return fechas.aFechaISO(this.#noche);
  }

  get prioritario() {
    return this.#prioritario;
  }

  static desdeFila(fila) {
    if (!fila) return null;
    const fecha = fechas.aFechaISO(fila.fecha);
    return new Ingreso({
      id: fila.id_ingreso,
      idCliente: fila.id_cliente,
      idPersona: fila.id_persona ?? null,
      cliente: fila.c_documento
        ? {
            id: fila.id_cliente,
            idPersona: fila.id_persona ?? null,
            sinCuenta: fila.id_cliente === null,
            nombreCompleto: [fila.c_primer_nombre, fila.c_primer_apellido].filter(Boolean).join(' '),
            numeroDocumento: fila.c_documento
          }
        : null,
      tipo: fila.tipo,
      fechaHora: `${fecha}T${String(fila.hora).slice(0, 8)}`,
      noche: fila.noche_operacion,
      puerta: fila.puerta_acceso,
      metodo: fila.metodo,
      prioritario: Number(fila.prioritario) === 1,
      idUsuario: fila.validado_por,
      tipoDispositivo: fila.tipo_dispositivo,
      idReserva: fila.id_reserva ?? null
    });
  }

  aFilaBaseDatos() {
    const texto = fechas.aFechaHoraMySQL(this.#fechaHora);
    return {
      id_cliente: this.#idCliente,
      id_persona: this.#idPersona,
      tipo: this.#tipo,
      fecha: texto.slice(0, 10),
      hora: texto.slice(11),
      noche_operacion: this.noche,
      puerta_acceso: this.#puerta,
      metodo: this.#metodo,
      prioritario: this.#prioritario ? 1 : 0,
      validado_por: this.#idUsuario,
      tipo_dispositivo: this.#tipoDispositivo,
      id_reserva: this.#idReserva,
      estado: 'valido'
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idCliente: this.#idCliente,
      idPersona: this.#idPersona,
      cliente: this.#cliente,
      tipo: this.#tipo,
      fechaHora: typeof this.#fechaHora === 'string' ? this.#fechaHora : fechas.aFechaHoraISO(this.#fechaHora),
      noche: this.noche,
      puerta: this.#puerta,
      metodo: this.#metodo,
      prioritario: this.#prioritario,
      idUsuario: this.#idUsuario,
      tipoDispositivo: this.#tipoDispositivo
    };
  }
}

module.exports = { Ingreso };
