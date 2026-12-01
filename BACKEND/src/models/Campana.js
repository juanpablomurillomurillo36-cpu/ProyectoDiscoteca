/**
 * models/Campana.js
 * ---------------------------------------------------------------------
 * Campana de promociones o de evento especial (spec 018, FR-001, FR-004).
 * Tabla `campanas` (AdjuntoCampana = imagen_url y video_url).
 * Recurrente: al enviarse vuelve a `programada` con la siguiente fecha.
 */

const fechas = require('../utils/fechas');
const { REGLAS_NOTIFICACION: R } = require('../utils/constants');

class Campana {
  static CAMPOS_EDITABLES = Object.freeze(['titulo', 'cuerpo', 'idPlantilla', 'idLista', 'idEvento', 'imagenUrl', 'videoUrl', 'programadaPara', 'recurrencia']);

  #id;
  #tipo;
  #titulo;
  #cuerpo;
  #idPlantilla;
  #idLista;
  #nombreLista;
  #idEvento;
  #imagenUrl;
  #videoUrl;
  #programadaPara;
  #recurrencia;
  #estado;
  #ultimoEnvio;
  #enviosRealizados;
  #idUsuario;
  #fechaCreacion;
  #fechaActualizacion;

  constructor(d = {}) {
    this.#id = d.id ?? null;
    this.#tipo = d.tipo;
    this.#titulo = d.titulo;
    this.#cuerpo = d.cuerpo;
    this.#idPlantilla = d.idPlantilla ?? null;
    this.#idLista = d.idLista ?? null;
    this.#nombreLista = d.nombreLista ?? null;
    this.#idEvento = d.idEvento ?? null;
    this.#imagenUrl = d.imagenUrl ?? null;
    this.#videoUrl = d.videoUrl ?? null;
    this.#programadaPara = d.programadaPara instanceof Date ? d.programadaPara : new Date(d.programadaPara);
    this.#recurrencia = d.recurrencia ?? 'ninguna';
    this.#estado = d.estado ?? R.ESTADO_CAMPANA.PROGRAMADA;
    this.#ultimoEnvio = d.ultimoEnvio ?? null;
    this.#enviosRealizados = Number(d.enviosRealizados ?? 0);
    this.#idUsuario = d.idUsuario ?? null;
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

  get titulo() {
    return this.#titulo;
  }

  get cuerpo() {
    return this.#cuerpo;
  }

  get idPlantilla() {
    return this.#idPlantilla;
  }

  get idLista() {
    return this.#idLista;
  }

  get idEvento() {
    return this.#idEvento;
  }

  get imagenUrl() {
    return this.#imagenUrl;
  }

  get videoUrl() {
    return this.#videoUrl;
  }

  get programadaPara() {
    return this.#programadaPara;
  }

  get recurrencia() {
    return this.#recurrencia;
  }

  get estado() {
    return this.#estado;
  }

  esEditable() {
    return R.EDITABLES.includes(this.#estado);
  }

  esRecurrente() {
    return this.#recurrencia !== 'ninguna';
  }

  estadosSiguientes() {
    return [...R.TRANSICIONES_CAMPANA[this.#estado]];
  }

  puedePasarA(estado) {
    return R.TRANSICIONES_CAMPANA[this.#estado].includes(estado);
  }

  /** Siguiente fecha de una recurrente, posterior a `ahora` (FR-001). */
  siguienteFecha(ahora = new Date()) {
    const siguiente = new Date(this.#programadaPara);
    do {
      if (this.#recurrencia === 'diaria') siguiente.setDate(siguiente.getDate() + 1);
      else if (this.#recurrencia === 'semanal') siguiente.setDate(siguiente.getDate() + 7);
      else siguiente.setMonth(siguiente.getMonth() + 1);
    } while (siguiente <= ahora);
    return siguiente;
  }

  cambiarEstado(estado) {
    this.#estado = estado;
  }

  marcarActualizado(fecha = new Date()) {
    this.#fechaActualizacion = fecha;
  }

  /** Solo una campana programada se puede reclamar para enviarla. */
  estaProgramada() {
    return this.#estado === R.ESTADO_CAMPANA.PROGRAMADA;
  }

  iniciarEnvio() {
    this.#estado = R.ESTADO_CAMPANA.ENVIANDO;
  }

  /** Cierra un envio: la recurrente queda programada para su siguiente fecha. */
  registrarEnvio(ahora = new Date()) {
    if (this.esRecurrente()) {
      this.#estado = R.ESTADO_CAMPANA.PROGRAMADA;
      this.#programadaPara = this.siguienteFecha(ahora);
    } else {
      this.#estado = R.ESTADO_CAMPANA.ENVIADA;
    }
    this.#ultimoEnvio = ahora;
    this.#enviosRealizados += 1;
    this.#fechaActualizacion = ahora;
  }

  aplicarCambios(cambios) {
    if (Object.hasOwn(cambios, 'titulo')) this.#titulo = cambios.titulo;
    if (Object.hasOwn(cambios, 'cuerpo')) this.#cuerpo = cambios.cuerpo;
    if (Object.hasOwn(cambios, 'idPlantilla')) this.#idPlantilla = cambios.idPlantilla;
    if (Object.hasOwn(cambios, 'idLista')) this.#idLista = cambios.idLista;
    if (Object.hasOwn(cambios, 'idEvento')) this.#idEvento = cambios.idEvento;
    if (Object.hasOwn(cambios, 'imagenUrl')) this.#imagenUrl = cambios.imagenUrl;
    if (Object.hasOwn(cambios, 'videoUrl')) this.#videoUrl = cambios.videoUrl;
    if (Object.hasOwn(cambios, 'programadaPara')) this.#programadaPara = new Date(cambios.programadaPara);
    if (Object.hasOwn(cambios, 'recurrencia')) this.#recurrencia = cambios.recurrencia;
    this.#fechaActualizacion = new Date();
  }

  aInstantanea() {
    return { tipo: this.#tipo, titulo: this.#titulo, idLista: this.#idLista, programadaPara: fechas.aFechaHoraISO(this.#programadaPara), recurrencia: this.#recurrencia, estado: this.#estado };
  }

  static desdeFila(fila) {
    if (!fila) return null;
    return new Campana({
      id: fila.id_campana,
      tipo: fila.tipo,
      titulo: fila.titulo,
      cuerpo: fila.cuerpo,
      idPlantilla: fila.id_plantilla,
      idLista: fila.id_lista,
      nombreLista: fila.nombre_lista ?? null,
      idEvento: fila.id_evento,
      imagenUrl: fila.imagen_url,
      videoUrl: fila.video_url,
      programadaPara: fila.programada_para,
      recurrencia: fila.recurrencia,
      estado: fila.estado,
      ultimoEnvio: fila.ultimo_envio,
      enviosRealizados: fila.envios_realizados,
      idUsuario: fila.id_usuario,
      fechaCreacion: fila.fecha_creacion,
      fechaActualizacion: fila.fecha_actualizacion
    });
  }

  aFilaBaseDatos() {
    return {
      tipo: this.#tipo,
      titulo: this.#titulo,
      cuerpo: this.#cuerpo,
      id_plantilla: this.#idPlantilla,
      id_lista: this.#idLista,
      id_evento: this.#idEvento,
      imagen_url: this.#imagenUrl,
      video_url: this.#videoUrl,
      programada_para: fechas.aFechaHoraMySQL(this.#programadaPara),
      recurrencia: this.#recurrencia,
      estado: this.#estado,
      ultimo_envio: this.#ultimoEnvio ? fechas.aFechaHoraMySQL(this.#ultimoEnvio) : null,
      envios_realizados: this.#enviosRealizados,
      id_usuario: this.#idUsuario,
      fecha_creacion: fechas.aFechaHoraMySQL(this.#fechaCreacion),
      fecha_actualizacion: this.#fechaActualizacion ? fechas.aFechaHoraMySQL(this.#fechaActualizacion) : null
    };
  }

  toJSON() {
    return {
      id: this.#id,
      tipo: this.#tipo,
      titulo: this.#titulo,
      cuerpo: this.#cuerpo,
      idPlantilla: this.#idPlantilla,
      lista: this.#idLista === null ? { id: null, nombre: 'Todos los suscritos' } : { id: this.#idLista, nombre: this.#nombreLista },
      idEvento: this.#idEvento,
      imagenUrl: this.#imagenUrl,
      videoUrl: this.#videoUrl,
      programadaPara: fechas.aFechaHoraISO(this.#programadaPara),
      recurrencia: this.#recurrencia,
      estado: this.#estado,
      estadosSiguientes: this.estadosSiguientes(),
      ultimoEnvio: fechas.aFechaHoraISO(this.#ultimoEnvio),
      enviosRealizados: this.#enviosRealizados,
      idUsuario: this.#idUsuario,
      fechaCreacion: fechas.aFechaHoraISO(this.#fechaCreacion),
      fechaActualizacion: fechas.aFechaHoraISO(this.#fechaActualizacion)
    };
  }
}

module.exports = { Campana };
