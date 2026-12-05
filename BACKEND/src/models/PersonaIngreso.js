/**
 * models/PersonaIngreso.js
 * ---------------------------------------------------------------------
 * Persona registrada en la puerta con el registro rapido (2026-12-05). No es
 * cliente ni tiene cuenta: solo se guardan sus datos para validar la edad y
 * registrar sus ingresos. Cuando crea su cuenta (o la registran como cliente)
 * con el mismo documento, sus ingresos pasan a ese cliente. Tabla `personas_ingreso`.
 *
 *   columna BD        <->  propiedad API
 *   id_persona             id
 *   tipo_documento         tipoDocumento
 *   documento              numeroDocumento
 *   primer_nombre          primerNombre
 *   primer_apellido        primerApellido
 *   fecha_nacimiento       fechaNacimiento
 *   telefono               telefono
 *   acepta_datos           aceptaDatos
 *   id_cliente             idCliente (cliente al que pasaron sus ingresos)
 *   fecha_creacion         fechaCreacion
 */

const fechas = require('../utils/fechas');
const { REGLAS_CLIENTE } = require('../utils/constants');

class PersonaIngreso {
  #id;
  #tipoDocumento;
  #numeroDocumento;
  #primerNombre;
  #primerApellido;
  #fechaNacimiento;
  #telefono;
  #aceptaDatos;
  #idCliente;
  #fechaCreacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#tipoDocumento = d.tipoDocumento ?? 'CC';
    this.#numeroDocumento = d.numeroDocumento;
    this.#primerNombre = d.primerNombre;
    this.#primerApellido = d.primerApellido;
    this.#fechaNacimiento = d.fechaNacimiento ?? null;
    this.#telefono = d.telefono ?? null;
    this.#aceptaDatos = Boolean(d.aceptaDatos);
    this.#idCliente = d.idCliente ?? null;
    this.#fechaCreacion = d.fechaCreacion ?? new Date();
  }

  static CAMPOS = Object.freeze(['tipoDocumento', 'numeroDocumento', 'primerNombre', 'primerApellido', 'fechaNacimiento', 'telefono', 'aceptaDatos']);

  get id() {
    return this.#id;
  }

  set id(v) {
    this.#id = v;
  }

  get idCliente() {
    return this.#idCliente;
  }

  get numeroDocumento() {
    return this.#numeroDocumento;
  }

  get nombreCompleto() {
    return [this.#primerNombre, this.#primerApellido].filter(Boolean).join(' ');
  }

  get fechaNacimiento() {
    return fechas.aFechaISO(this.#fechaNacimiento);
  }

  /** La persona de la puerta siempre esta "activa": no tiene estado propio. */
  estaActivo() {
    return true;
  }

  edad(hoy = fechas.hoyISO()) {
    return fechas.edadEn(this.fechaNacimiento, hoy);
  }

  esMayorDeEdad() {
    return this.edad() >= REGLAS_CLIENTE.EDAD_MINIMA;
  }

  /** Mismo formato que Cliente.aResumen() para la ficha de la puerta. */
  aResumen() {
    return { id: null, idPersona: this.#id, sinCuenta: true, nombreCompleto: this.nombreCompleto, numeroDocumento: this.#numeroDocumento, esVip: false, estado: 'activo' };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new PersonaIngreso({
      id: fila.id_persona,
      tipoDocumento: fila.tipo_documento,
      numeroDocumento: fila.documento,
      primerNombre: fila.primer_nombre,
      primerApellido: fila.primer_apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      telefono: fila.telefono,
      aceptaDatos: Number(fila.acepta_datos) === 1,
      idCliente: fila.id_cliente,
      fechaCreacion: fila.fecha_creacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo_documento: this.#tipoDocumento,
      documento: this.#numeroDocumento,
      primer_nombre: this.#primerNombre,
      primer_apellido: this.#primerApellido,
      fecha_nacimiento: this.fechaNacimiento,
      telefono: this.#telefono,
      acepta_datos: this.#aceptaDatos ? 1 : 0,
      id_cliente: this.#idCliente,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion)
    };
  }

  toJSON() {
    const edad = this.#fechaNacimiento ? this.edad() : null;
    return {
      id: this.#id,
      sinCuenta: this.#idCliente === null,
      tipoDocumento: this.#tipoDocumento,
      numeroDocumento: this.#numeroDocumento,
      primerNombre: this.#primerNombre,
      primerApellido: this.#primerApellido,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.fechaNacimiento,
      edad,
      mayorDeEdad: edad !== null && edad >= REGLAS_CLIENTE.EDAD_MINIMA,
      telefono: this.#telefono,
      idCliente: this.#idCliente,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion)
    };
  }
}

module.exports = { PersonaIngreso };
