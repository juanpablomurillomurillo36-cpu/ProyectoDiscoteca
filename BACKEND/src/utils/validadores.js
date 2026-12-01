/**
 * utils/validadores.js
 * ---------------------------------------------------------------------
 * ColectorErrores acumula TODOS los errores de una peticion y los lanza
 * juntos como un AppError 422, con un detalle { campo, mensaje } por error.
 * Asi el frontend puede mostrar cada mensaje junto a su campo.
 */

const MENSAJES = require('./mensajes');

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const PATRON_FECHA_HORA = /^\d{4}-\d{2}-\d{2}[T ]([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

function estaAusente(valor) {
  return valor === null || valor === undefined || valor === '';
}

function esEnteroPositivo(valor) {
  if (typeof valor === 'boolean' || estaAusente(valor)) return false;
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0;
}

function esNumero(valor) {
  if (typeof valor === 'boolean' || estaAusente(valor) || Array.isArray(valor)) return false;
  if (typeof valor === 'string' && !/^[+-]?\d+(\.\d+)?$/.test(valor.trim())) return false;
  return Number.isFinite(Number(valor));
}

/** "AAAA-MM-DD" que existe en el calendario (rechaza 2026-02-30). */
function esFechaValida(valor) {
  if (typeof valor !== 'string' || !PATRON_FECHA.test(valor)) return false;
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
}

function esHoraValida(valor) {
  return typeof valor === 'string' && PATRON_HORA.test(valor);
}

function esFechaHoraValida(valor) {
  return typeof valor === 'string' && PATRON_FECHA_HORA.test(valor) && esFechaValida(valor.slice(0, 10));
}

class ColectorErrores {
  #errores;

  constructor() {
    this.#errores = [];
  }

  get errores() {
    return [...this.#errores];
  }

  get esValido() {
    return this.#errores.length === 0;
  }

  agregar(campo, mensaje) {
    this.#errores.push({ campo, mensaje });
    return this;
  }

  /** true si ya hay un error registrado para ese campo. */
  tieneError(campo) {
    return this.#errores.some((error) => error.campo === campo);
  }

  /**
   * Texto con longitud minima/maxima y patron opcional.
   * opciones: { requerido = true, minimo = 0, maximo, patron, ejemplo }
   */
  exigirTexto(campo, valor, opciones = {}) {
    const { requerido = true, minimo = 0, maximo = 255, patron = null, ejemplo = '' } = opciones;

    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (typeof valor !== 'string') {
      return this.agregar(campo, MENSAJES.VALIDACION.TEXTO(campo));
    }
    if (valor.length < minimo || valor.length > maximo) {
      return this.agregar(
        campo,
        minimo > 0
          ? MENSAJES.VALIDACION.LONGITUD(campo, minimo, maximo)
          : MENSAJES.VALIDACION.LONGITUD_MAXIMA(campo, maximo)
      );
    }
    if (patron !== null && !patron.test(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.FORMATO(campo, ejemplo));
    }
    return this;
  }

  exigirValorDeLista(campo, valor, listaPermitida, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!listaPermitida.includes(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.VALOR_PERMITIDO(campo, listaPermitida));
    }
    return this;
  }

  /**
   * Lista de ids enteros positivos, sin repetidos y con un minimo de elementos.
   * opciones: { requerido = true, minimo = 1, mensajeMinimo }
   */
  exigirListaIds(campo, valor, opciones = {}) {
    const { requerido = true, minimo = 1, mensajeMinimo = null } = opciones;

    if (valor === undefined || valor === null) {
      if (requerido) this.agregar(campo, mensajeMinimo ?? MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!Array.isArray(valor)) {
      return this.agregar(campo, MENSAJES.VALIDACION.LISTA(campo));
    }
    if (valor.length < minimo) {
      return this.agregar(campo, mensajeMinimo ?? MENSAJES.VALIDACION.LISTA_MINIMO(campo, minimo));
    }
    if (!valor.every(esEnteroPositivo)) {
      return this.agregar(campo, MENSAJES.VALIDACION.LISTA_IDS(campo));
    }
    if (new Set(valor.map(Number)).size !== valor.length) {
      this.agregar(campo, MENSAJES.VALIDACION.LISTA_REPETIDOS(campo));
    }
    return this;
  }

  /** Lista de objetos (p. ej. el detalle de una compra). opciones: { minimo = 1, mensajeMinimo } */
  exigirLista(campo, valor, opciones = {}) {
    const { minimo = 1, mensajeMinimo = null } = opciones;
    if (valor === undefined || valor === null) {
      return this.agregar(campo, mensajeMinimo ?? MENSAJES.VALIDACION.REQUERIDO(campo));
    }
    if (!Array.isArray(valor)) {
      return this.agregar(campo, MENSAJES.VALIDACION.LISTA(campo));
    }
    if (valor.length < minimo) {
      this.agregar(campo, mensajeMinimo ?? MENSAJES.VALIDACION.LISTA_MINIMO(campo, minimo));
    }
    return this;
  }

  /** Correo con formato valido. opciones: { requerido = true, maximo = 120 } */
  exigirEmail(campo, valor, opciones = {}) {
    const { requerido = true, maximo = 120 } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (typeof valor !== 'string' || valor.length > maximo || !PATRON_EMAIL.test(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.EMAIL(campo));
    }
    return this;
  }

  /** Entero con rango opcional. opciones: { requerido = true, minimo, maximo } */
  exigirEntero(campo, valor, opciones = {}) {
    const { requerido = true, minimo = null, maximo = null } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esNumero(valor) || !Number.isInteger(Number(valor))) {
      return this.agregar(campo, MENSAJES.VALIDACION.ENTERO(campo));
    }
    this.#verificarRango(campo, Number(valor), minimo, maximo);
    return this;
  }

  /** Numero con decimales y rango opcional. opciones: { requerido = true, minimo, maximo, decimales = 2 } */
  exigirNumero(campo, valor, opciones = {}) {
    const { requerido = true, minimo = null, maximo = null, decimales = 2 } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esNumero(valor)) {
      return this.agregar(campo, MENSAJES.VALIDACION.NUMERO(campo));
    }
    const parteDecimal = String(valor).split('.')[1];
    if (parteDecimal !== undefined && parteDecimal.length > decimales) {
      return this.agregar(campo, MENSAJES.VALIDACION.DECIMALES(campo, decimales));
    }
    this.#verificarRango(campo, Number(valor), minimo, maximo);
    return this;
  }

  /** Id entero positivo enviado en el cuerpo (llave foranea). */
  exigirId(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esEnteroPositivo(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.ID_CAMPO(campo));
    }
    return this;
  }

  exigirBooleano(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (valor === undefined || valor === null) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (typeof valor !== 'boolean') {
      this.agregar(campo, MENSAJES.VALIDACION.BOOLEANO(campo));
    }
    return this;
  }

  /** Fecha "AAAA-MM-DD" existente en el calendario. */
  exigirFecha(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esFechaValida(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.FORMATO(campo, 'AAAA-MM-DD'));
    }
    return this;
  }

  /** Hora "HH:mm" o "HH:mm:ss" (24 h). */
  exigirHora(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esHoraValida(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.FORMATO(campo, 'HH:mm'));
    }
    return this;
  }

  /** Fecha y hora "AAAA-MM-DDTHH:mm". */
  exigirFechaHora(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    if (!esFechaHoraValida(valor)) {
      this.agregar(campo, MENSAJES.VALIDACION.FORMATO(campo, 'AAAA-MM-DDTHH:mm'));
    }
    return this;
  }

  /** ?desde y ?hasta opcionales de los reportes y consultas por periodo. */
  exigirRangoFechas(desde, hasta, opciones = {}) {
    const { requerido = false } = opciones;
    this.exigirFecha('desde', desde, { requerido });
    this.exigirFecha('hasta', hasta, { requerido });
    if (!this.tieneError('desde') && !this.tieneError('hasta') && desde && hasta && desde > hasta) {
      this.agregar('hasta', MENSAJES.VALIDACION.RANGO_FECHAS);
    }
    return this;
  }

  /** RNF-SEG-02: >= 8 caracteres con mayuscula, minuscula, numero y caracter especial. */
  exigirContrasena(campo, valor, opciones = {}) {
    const { requerido = true } = opciones;
    if (estaAusente(valor)) {
      if (requerido) this.agregar(campo, MENSAJES.VALIDACION.REQUERIDO(campo));
      return this;
    }
    const cumple =
      typeof valor === 'string' &&
      valor.length >= 8 &&
      valor.length <= 72 &&
      /[A-Z]/.test(valor) &&
      /[a-z]/.test(valor) &&
      /\d/.test(valor) &&
      /[^A-Za-z0-9]/.test(valor);
    if (!cumple) {
      this.agregar(campo, MENSAJES.USUARIO.CONTRASENA_POLITICA);
    }
    return this;
  }

  /** ?formato de los reportes: solo json (decision del equipo, exportes en el frontend). */
  exigirFormatoJSON(formato) {
    if (!estaAusente(formato) && formato !== 'json') {
      this.agregar('formato', MENSAJES.VALIDACION.SOLO_JSON);
    }
    return this;
  }

  #verificarRango(campo, numero, minimo, maximo) {
    if (minimo !== null && numero < minimo) {
      this.agregar(campo, MENSAJES.VALIDACION.MINIMO(campo, minimo));
    } else if (maximo !== null && numero > maximo) {
      this.agregar(campo, MENSAJES.VALIDACION.MAXIMO(campo, maximo));
    }
  }

  /** Lanza un AppError 422 si se acumulo algun error. */
  lanzarSiHay(mensaje = MENSAJES.VALIDACION.DATOS_INVALIDOS) {
    if (!this.esValido) {
      const AppError = require('./AppError');
      throw AppError.validacion(mensaje, this.errores);
    }
  }
}

module.exports = {
  estaAusente,
  esEnteroPositivo,
  esNumero,
  esFechaValida,
  esHoraValida,
  esFechaHoraValida,
  ColectorErrores
};
