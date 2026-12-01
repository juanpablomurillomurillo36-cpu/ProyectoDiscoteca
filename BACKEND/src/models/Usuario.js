/**
 * models/Usuario.js
 * ---------------------------------------------------------------------
 * Entidad Usuario (spec 002). Tabla `usuarios`.
 *
 *   columna BD             <->  propiedad API
 *   id_usuario                  id
 *   nombre_usuario              nombreUsuario   (unico, no modificable - RN-05)
 *   primer_nombre ...           primerNombre, segundoNombre, primerApellido, segundoApellido
 *   (calculado)                 nombreCompleto
 *   email                       correo
 *   contrasena_hash             (nunca sale en la API - RNF-SEG-02)
 *   telefono                    telefono
 *   id_rol / roles.nombre_rol   rol: { id, nombre }
 *   estado                      estado
 *   fecha_creacion              fechaCreacion
 *   fecha_actualizacion         fechaActualizacion
 */

const fechas = require('../utils/fechas');
const { ESTADO } = require('../utils/constants');

class Usuario {
  #id;
  #idRol;
  #nombreRol;
  #nombreUsuario;
  #primerNombre;
  #segundoNombre;
  #primerApellido;
  #segundoApellido;
  #correo;
  #contrasenaHash;
  #telefono;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;
  #intentosFallidos;
  #bloqueadoHasta;

  constructor({
    id = null,
    idRol = null,
    nombreRol = null,
    nombreUsuario,
    primerNombre,
    segundoNombre = null,
    primerApellido,
    segundoApellido = null,
    correo,
    contrasenaHash = null,
    telefono = null,
    estado = ESTADO.ACTIVO,
    fechaCreacion = null,
    fechaActualizacion = null,
    intentosFallidos = 0,
    bloqueadoHasta = null
  } = {}) {
    this.#id = id;
    this.#idRol = idRol;
    this.#nombreRol = nombreRol;
    this.#nombreUsuario = nombreUsuario;
    this.#primerNombre = primerNombre;
    this.#segundoNombre = segundoNombre;
    this.#primerApellido = primerApellido;
    this.#segundoApellido = segundoApellido;
    this.#correo = correo;
    this.#contrasenaHash = contrasenaHash;
    this.#telefono = telefono;
    this.#estado = estado;
    this.#fechaCreacion = fechaCreacion;
    this.#fechaActualizacion = fechaActualizacion;
    this.#intentosFallidos = Number(intentosFallidos ?? 0);
    this.#bloqueadoHasta = bloqueadoHasta ?? null;
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idRol() {
    return this.#idRol;
  }

  set idRol(valor) {
    this.#idRol = valor;
  }

  get nombreRol() {
    return this.#nombreRol;
  }

  set nombreRol(valor) {
    this.#nombreRol = valor;
  }

  /** Solo lectura: RN-05, el nombre de usuario no se modifica. */
  get nombreUsuario() {
    return this.#nombreUsuario;
  }

  get primerNombre() {
    return this.#primerNombre;
  }

  set primerNombre(valor) {
    this.#primerNombre = valor;
  }

  get segundoNombre() {
    return this.#segundoNombre;
  }

  set segundoNombre(valor) {
    this.#segundoNombre = valor;
  }

  get primerApellido() {
    return this.#primerApellido;
  }

  set primerApellido(valor) {
    this.#primerApellido = valor;
  }

  get segundoApellido() {
    return this.#segundoApellido;
  }

  set segundoApellido(valor) {
    this.#segundoApellido = valor;
  }

  get nombreCompleto() {
    return [this.#primerNombre, this.#segundoNombre, this.#primerApellido, this.#segundoApellido].filter(Boolean).join(' ');
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = valor;
  }

  get contrasenaHash() {
    return this.#contrasenaHash;
  }

  set contrasenaHash(valor) {
    this.#contrasenaHash = valor;
  }

  get telefono() {
    return this.#telefono;
  }

  set telefono(valor) {
    this.#telefono = valor;
  }

  get estado() {
    return this.#estado;
  }

  get fechaCreacion() {
    return fechas.aFechaHoraISO(this.#fechaCreacion);
  }

  get fechaActualizacion() {
    return fechas.aFechaHoraISO(this.#fechaActualizacion);
  }

  // ---------- Comportamiento de dominio ----------

  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  get bloqueadoHasta() {
    return this.#bloqueadoHasta;
  }

  /** RN-06: la cuenta sigue bloqueada mientras no pase la hora de desbloqueo. */
  estaBloqueado(ahora = new Date()) {
    return this.#bloqueadoHasta !== null && new Date(this.#bloqueadoHasta) > ahora;
  }

  /** RN-06: suma un intento fallido; al llegar al maximo bloquea la cuenta y reinicia el contador. */
  registrarIntentoFallido(intentosMaximos, minutosBloqueo, ahora = new Date()) {
    this.#intentosFallidos += 1;
    if (this.#intentosFallidos >= intentosMaximos) {
      this.#intentosFallidos = 0;
      this.#bloqueadoHasta = new Date(ahora.getTime() + minutosBloqueo * 60 * 1000);
    }
  }

  /** Inicio de sesion correcto o contrasena restablecida: sin intentos ni bloqueo. */
  reiniciarIntentos() {
    this.#intentosFallidos = 0;
    this.#bloqueadoHasta = null;
  }

  /** Foto para la bitacora: sin la contrasena. */
  aInstantanea() {
    return {
      nombreUsuario: this.#nombreUsuario,
      nombreCompleto: this.nombreCompleto,
      correo: this.#correo,
      telefono: this.#telefono,
      idRol: this.#idRol,
      estado: this.#estado
    };
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    return new Usuario({
      id: fila.id_usuario,
      idRol: fila.id_rol,
      nombreRol: fila.nombre_rol ?? null,
      nombreUsuario: fila.nombre_usuario,
      primerNombre: fila.primer_nombre,
      segundoNombre: fila.segundo_nombre,
      primerApellido: fila.primer_apellido,
      segundoApellido: fila.segundo_apellido,
      correo: fila.email,
      contrasenaHash: fila.contrasena_hash ?? null,
      telefono: fila.telefono,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion,
      intentosFallidos: fila.intentos_fallidos,
      bloqueadoHasta: fila.bloqueado_hasta
    });
  }

  static desdeJSON(datos = {}) {
    return new Usuario({
      idRol: datos.idRol === undefined || datos.idRol === null ? null : Number(datos.idRol),
      nombreUsuario: datos.nombreUsuario,
      primerNombre: datos.primerNombre,
      segundoNombre: datos.segundoNombre ?? null,
      primerApellido: datos.primerApellido,
      segundoApellido: datos.segundoApellido ?? null,
      correo: datos.correo,
      telefono: datos.telefono ?? null,
      estado: datos.estado ?? ESTADO.ACTIVO,
      fechaCreacion: new Date()
    });
  }

  aFilaBaseDatos() {
    return {
      id_rol: this.#idRol,
      nombre_usuario: this.#nombreUsuario,
      primer_nombre: this.#primerNombre,
      segundo_nombre: this.#segundoNombre,
      primer_apellido: this.#primerApellido,
      segundo_apellido: this.#segundoApellido,
      email: this.#correo,
      contrasena_hash: this.#contrasenaHash,
      telefono: this.#telefono,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion),
      intentos_fallidos: this.#intentosFallidos,
      bloqueado_hasta: this.#bloqueadoHasta === null ? null : fechas.aFechaHoraMySQL(this.#bloqueadoHasta)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      nombreUsuario: this.#nombreUsuario,
      primerNombre: this.#primerNombre,
      segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido,
      segundoApellido: this.#segundoApellido,
      nombreCompleto: this.nombreCompleto,
      correo: this.#correo,
      telefono: this.#telefono,
      rol: { id: this.#idRol, nombre: this.#nombreRol },
      estado: this.#estado,
      activo: this.estaActivo(),
      fechaCreacion: this.fechaCreacion,
      fechaActualizacion: this.fechaActualizacion
    };
  }
}

/**
 * UsuarioAutenticado (clase interna de Usuario)
 * ---------------------------------------------------------------------
 * Representa al usuario que hace la peticion (req.usuario). Lo construye
 * el middleware de autenticacion en CADA peticion con los datos frescos
 * de la BD, asi un cambio de permisos aplica en la siguiente peticion
 * (FR-004) y un rol inactivo pierde el acceso de inmediato (FR-006).
 */

class UsuarioAutenticado {
  #id;
  #email;
  #nombreCompleto;
  #idRol;
  #nombreRol;
  #permisos; // Set con los nombres de los permisos activos del rol

  constructor(id, email, nombreCompleto, idRol, nombreRol, permisos = []) {
    this.#id = id;
    this.#email = email;
    this.#nombreCompleto = nombreCompleto;
    this.#idRol = idRol;
    this.#nombreRol = nombreRol;
    this.#permisos = new Set(permisos);
  }

  get id() {
    return this.#id;
  }

  get email() {
    return this.#email;
  }

  get nombreCompleto() {
    return this.#nombreCompleto;
  }

  get idRol() {
    return this.#idRol;
  }

  get nombreRol() {
    return this.#nombreRol;
  }

  get permisos() {
    return [...this.#permisos];
  }

  tienePermiso(nombrePermiso) {
    return this.#permisos.has(nombrePermiso);
  }

  tieneRol(nombreRol) {
    return this.#nombreRol === nombreRol;
  }

  toJSON() {
    return {
      id: this.#id,
      email: this.#email,
      nombreCompleto: this.#nombreCompleto,
      rol: { id: this.#idRol, nombre: this.#nombreRol },
      permisos: this.permisos
    };
  }
}

module.exports = { Usuario, UsuarioAutenticado };
