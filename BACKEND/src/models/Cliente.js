/**
 * models/Cliente.js
 * ---------------------------------------------------------------------
 * Entidad Cliente (spec 007). Tabla `clientes`.
 *
 *   columna BD                  <->  propiedad API
 *   id_cliente                       id
 *   id_usuario                       idUsuario         (cuenta en linea, opcional)
 *   tipo_documento, documento        tipoDocumento, numeroDocumento (unico)
 *   primer_nombre ... segundo_apellido  (spec: nombre, apellido) + nombreCompleto
 *   fecha_nacimiento                 fechaNacimiento   (edad >= 18, RN-02)
 *   email, telefono                  correo, telefono
 *   direccion, ciudad, genero        direccion, ciudad, genero
 *   id_categoria_cliente             categoria: { id, nombre }
 *   es_vip                           esVip             (lo gestiona la spec 008)
 *   acepta_datos / acepta_promociones  aceptaDatos / aceptaPromociones (Ley 1581)
 *   puntos_acumulados                saldoPuntos       (spec 019)
 *   estado                           estado            (RN-13)
 */

const ubicaciones = require('../utils/ubicaciones');
const fechas = require('../utils/fechas');
const { ESTADO, REGLAS_CLIENTE } = require('../utils/constants');

class Cliente {
  #id;
  #idUsuario;
  #tipoDocumento;
  #numeroDocumento;
  #primerNombre;
  #segundoNombre;
  #primerApellido;
  #segundoApellido;
  #fechaNacimiento;
  #correo;
  #telefono;
  #direccion;
  #ciudad;
  #departamento;
  #codigoMunicipio;
  #genero;
  #idCategoria;
  #nombreCategoria;
  #esVip;
  #aceptaDatos;
  #aceptaPromociones;
  #saldoPuntos;
  #estado;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(datos = {}) {
    this.#id = datos.id ?? null;
    this.#idUsuario = datos.idUsuario ?? null;
    this.#tipoDocumento = datos.tipoDocumento ?? 'CC';
    this.#numeroDocumento = datos.numeroDocumento;
    this.#primerNombre = datos.primerNombre;
    this.#segundoNombre = datos.segundoNombre ?? null;
    this.#primerApellido = datos.primerApellido;
    this.#segundoApellido = datos.segundoApellido ?? null;
    this.#fechaNacimiento = datos.fechaNacimiento ?? null;
    this.#correo = datos.correo ?? null;
    this.#telefono = datos.telefono ?? null;
    this.#direccion = datos.direccion ?? null;
    this.#ciudad = datos.ciudad ?? null;
    this.#departamento = datos.departamento ?? null;
    this.#codigoMunicipio = datos.codigoMunicipio ?? null;
    this.#genero = datos.genero ?? null;
    this.#idCategoria = datos.idCategoria === undefined || datos.idCategoria === null ? null : Number(datos.idCategoria);
    this.#nombreCategoria = datos.nombreCategoria ?? null;
    this.#esVip = Boolean(datos.esVip);
    this.#aceptaDatos = Boolean(datos.aceptaDatos);
    this.#aceptaPromociones = Boolean(datos.aceptaPromociones);
    this.#saldoPuntos = Number(datos.saldoPuntos ?? 0);
    this.#estado = datos.estado ?? ESTADO.ACTIVO;
    this.#fechaCreacion = datos.fechaCreacion ?? null;
    this.#fechaActualizacion = datos.fechaActualizacion ?? null;
  }

  /** Campos que el personal puede modificar (HU-44). */
  static CAMPOS_EDITABLES = Object.freeze([
    'tipoDocumento',
    'numeroDocumento',
    'primerNombre',
    'segundoNombre',
    'primerApellido',
    'segundoApellido',
    'fechaNacimiento',
    'correo',
    'telefono',
    'direccion',
    'codigoMunicipio',
    'genero',
    'idCategoria',
    'aceptaPromociones'
  ]);

  /** Campos que el propio cliente puede modificar (HU-48 / FR-014). */
  static CAMPOS_PERFIL = Object.freeze(['direccion', 'telefono', 'correo', 'codigoMunicipio', 'genero', 'aceptaPromociones']);

  get id() {
    return this.#id;
  }

  set id(valor) {
    this.#id = valor;
  }

  get idUsuario() {
    return this.#idUsuario;
  }

  set idUsuario(valor) {
    this.#idUsuario = valor;
  }

  get tipoDocumento() {
    return this.#tipoDocumento;
  }

  set tipoDocumento(valor) {
    this.#tipoDocumento = valor;
  }

  get numeroDocumento() {
    return this.#numeroDocumento;
  }

  set numeroDocumento(valor) {
    this.#numeroDocumento = valor;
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

  get fechaNacimiento() {
    return fechas.aFechaISO(this.#fechaNacimiento);
  }

  set fechaNacimiento(valor) {
    this.#fechaNacimiento = valor;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = valor;
  }

  get telefono() {
    return this.#telefono;
  }

  set telefono(valor) {
    this.#telefono = valor;
  }

  get direccion() {
    return this.#direccion;
  }

  set direccion(valor) {
    this.#direccion = valor;
  }

  get ciudad() {
    return this.#ciudad;
  }

  set ciudad(valor) {
    this.#ciudad = valor;
  }

  get departamento() {
    return this.#departamento;
  }

  get codigoMunicipio() {
    return this.#codigoMunicipio;
  }

  /** 2026-12-05: el lugar se elige de la DIVIPOLA; ciudad y departamento salen del codigo DANE. */
  set codigoMunicipio(codigo) {
    const lugar = codigo ? ubicaciones.municipio(codigo) : null;
    this.#codigoMunicipio = lugar ? lugar.codigo : null;
    this.#ciudad = lugar ? lugar.nombre : null;
    this.#departamento = lugar ? lugar.departamento.nombre : null;
  }

  get genero() {
    return this.#genero;
  }

  set genero(valor) {
    this.#genero = valor;
  }

  get idCategoria() {
    return this.#idCategoria;
  }

  set idCategoria(valor) {
    this.#idCategoria = Number(valor);
  }

  get esVip() {
    return this.#esVip;
  }

  get aceptaPromociones() {
    return this.#aceptaPromociones;
  }

  set aceptaPromociones(valor) {
    this.#aceptaPromociones = Boolean(valor);
  }

  get saldoPuntos() {
    return this.#saldoPuntos;
  }

  get estado() {
    return this.#estado;
  }

  // ---------- Comportamiento de dominio ----------

  /** RN-02 / RNF-SAF-01: quien cumple 18 hoy se admite. */
  static esMayorDeEdad(fechaNacimientoISO, hoy = fechas.hoyISO()) {
    return fechas.edadEn(fechaNacimientoISO, hoy) >= REGLAS_CLIENTE.EDAD_MINIMA;
  }

  esMayorDeEdad() {
    return this.#fechaNacimiento !== null && Cliente.esMayorDeEdad(this.fechaNacimiento);
  }

  /** RN-13 */
  estaActivo() {
    return this.#estado === ESTADO.ACTIVO;
  }

  tieneCuenta() {
    return this.#idUsuario !== null;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  /** 008: el cliente es VIP mientras tenga una condicion VIP activa. */
  marcarVip(esVip) {
    this.#esVip = Boolean(esVip);
  }

  /** RNF-PRI-01: autorizacion de tratamiento de datos. */
  aceptarTratamientoDatos() {
    this.#aceptaDatos = true;
  }

  aInstantanea() {
    const foto = {};
    for (const campo of Cliente.CAMPOS_EDITABLES) foto[campo] = this[campo];
    foto.estado = this.#estado;
    return foto;
  }

  aResumen() {
    return { id: this.#id, nombreCompleto: this.nombreCompleto, numeroDocumento: this.#numeroDocumento, esVip: this.#esVip, estado: this.#estado };
  }

  // ---------- Conversiones ----------

  static desdeFila(fila) {
    if (!fila) return null;
    return new Cliente({
      id: fila.id_cliente,
      idUsuario: fila.id_usuario,
      tipoDocumento: fila.tipo_documento,
      numeroDocumento: fila.documento,
      primerNombre: fila.primer_nombre,
      segundoNombre: fila.segundo_nombre,
      primerApellido: fila.primer_apellido,
      segundoApellido: fila.segundo_apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      correo: fila.email,
      telefono: fila.telefono,
      direccion: fila.direccion,
      ciudad: fila.ciudad,
      departamento: fila.departamento ?? null,
      codigoMunicipio: fila.codigo_municipio ?? null,
      genero: fila.genero,
      idCategoria: fila.id_categoria_cliente,
      nombreCategoria: fila.nombre_categoria ?? null,
      esVip: Number(fila.es_vip) === 1,
      aceptaDatos: Number(fila.acepta_datos) === 1,
      aceptaPromociones: Number(fila.acepta_promociones) === 1,
      saldoPuntos: fila.puntos_acumulados ?? 0,
      estado: fila.estado,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  static desdeJSON(datos = {}) {
    const cliente = new Cliente({ ...datos, id: null, esVip: false, saldoPuntos: 0, estado: ESTADO.ACTIVO, fechaCreacion: new Date() });
    if (datos.codigoMunicipio) cliente.codigoMunicipio = datos.codigoMunicipio;
    return cliente;
  }

  aFilaBaseDatos() {
    return {
      id_usuario: this.#idUsuario,
      tipo_documento: this.#tipoDocumento,
      documento: this.#numeroDocumento,
      primer_nombre: this.#primerNombre,
      segundo_nombre: this.#segundoNombre,
      primer_apellido: this.#primerApellido,
      segundo_apellido: this.#segundoApellido,
      fecha_nacimiento: this.fechaNacimiento,
      email: this.#correo,
      telefono: this.#telefono,
      direccion: this.#direccion,
      ciudad: this.#ciudad,
      departamento: this.#departamento,
      codigo_municipio: this.#codigoMunicipio,
      genero: this.#genero,
      id_categoria_cliente: this.#idCategoria,
      es_vip: this.#esVip ? 1 : 0,
      acepta_datos: this.#aceptaDatos ? 1 : 0,
      acepta_promociones: this.#aceptaPromociones ? 1 : 0,
      puntos_acumulados: this.#saldoPuntos,
      estado: this.#estado,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion ?? new Date()),
      fecha_actualizacion: this.#fechaActualizacion === null ? null : fechas.aFechaHoraMySQL(this.#fechaActualizacion)
    };
  }

  toJSON() {
    return {
      id: this.#id,
      idUsuario: this.#idUsuario,
      tieneCuenta: this.tieneCuenta(),
      tipoDocumento: this.#tipoDocumento,
      numeroDocumento: this.#numeroDocumento,
      primerNombre: this.#primerNombre,
      segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido,
      segundoApellido: this.#segundoApellido,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.fechaNacimiento,
      correo: this.#correo,
      telefono: this.#telefono,
      direccion: this.#direccion,
      ciudad: this.#ciudad,
      departamento: this.#departamento,
      codigoMunicipio: this.#codigoMunicipio,
      genero: this.#genero,
      categoria: { id: this.#idCategoria, nombre: this.#nombreCategoria },
      esVip: this.#esVip,
      aceptaDatos: this.#aceptaDatos,
      aceptaPromociones: this.#aceptaPromociones,
      saldoPuntos: this.#saldoPuntos,
      estado: this.#estado,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Cliente };
