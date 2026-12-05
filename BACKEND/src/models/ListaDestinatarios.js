/**
 * models/ListaDestinatarios.js
 * ---------------------------------------------------------------------
 * Segmento de clientes (spec 018, FR-010). Tablas `listas_destinatarios`
 * y `lista_cliente` (miembros manuales).
 * criterios: { categoria, nivelVip, soloVip, ciudad, codigoMunicipio, genero, mesNacimiento } -> AND.
 * Miembros = clientes que cumplen los criterios (si hay) UNION miembros manuales.
 * Automatica (2026-12-05): la crea y mantiene el sistema; solo criterios, sin miembros
 * manuales, y sus miembros son solo los clientes que aceptan notificaciones.
 */

const fechas = require('../utils/fechas');

class ListaDestinatarios {
  static CRITERIOS = Object.freeze(['categoria', 'nivelVip', 'soloVip', 'ciudad', 'codigoMunicipio', 'genero', 'mesNacimiento']);
  static CAMPOS_EDITABLES = Object.freeze(['nombre', 'tipoNotificacion', 'criterios']);

  #id;
  #nombre;
  #tipoNotificacion;
  #criterios;
  #fechaCreacion;
  #fechaActualizacion;
  #conteo;
  #automatica;
  #claveAutomatica;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#nombre = d.nombre;
    this.#tipoNotificacion = d.tipoNotificacion;
    this.#criterios = ListaDestinatarios.limpiarCriterios(d.criterios);
    this.#fechaCreacion = d.fechaCreacion ?? new Date();
    this.#fechaActualizacion = d.fechaActualizacion ?? null;
    this.#conteo = d.conteo ?? null;
    this.#automatica = Boolean(d.automatica);
    this.#claveAutomatica = d.claveAutomatica ?? null;
  }

  get esAutomatica() {
    return this.#automatica;
  }

  static limpiarCriterios(criterios) {
    const valor = typeof criterios === 'string' ? JSON.parse(criterios) : criterios;
    if (!valor || typeof valor !== 'object') return {};
    return Object.fromEntries(Object.entries(valor).filter(([k, v]) => ListaDestinatarios.CRITERIOS.includes(k) && v !== null && v !== undefined && v !== '' && v !== false));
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

  get tipoNotificacion() {
    return this.#tipoNotificacion;
  }

  get criterios() {
    return { ...this.#criterios };
  }

  tieneCriterios() {
    return Object.keys(this.#criterios).length > 0;
  }

  set conteo(v) {
    this.#conteo = v;
  }

  aplicarCambios(cambios) {
    if (Object.hasOwn(cambios, 'nombre')) this.#nombre = cambios.nombre;
    if (Object.hasOwn(cambios, 'tipoNotificacion')) this.#tipoNotificacion = cambios.tipoNotificacion;
    if (Object.hasOwn(cambios, 'criterios')) this.#criterios = ListaDestinatarios.limpiarCriterios(cambios.criterios);
    this.#fechaActualizacion = new Date();
  }

  aInstantanea() {
    return { nombre: this.#nombre, tipoNotificacion: this.#tipoNotificacion, criterios: this.criterios };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new ListaDestinatarios({
      id: fila.id_lista,
      nombre: fila.nombre,
      tipoNotificacion: fila.tipo_notificacion,
      criterios: fila.criterios,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion,
      automatica: Number(fila.automatica) === 1,
      claveAutomatica: fila.clave_automatica
    });
  }

  aFilaBaseDatos() {
    return {
      nombre: this.#nombre,
      tipo_notificacion: this.#tipoNotificacion,
      criterios: this.tieneCriterios() ? JSON.stringify(this.#criterios) : null,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion),
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      tipoNotificacion: this.#tipoNotificacion,
      criterios: this.criterios,
      automatica: this.#automatica,
      ...(this.#conteo ? { conteo: this.#conteo } : {}),
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { ListaDestinatarios };
