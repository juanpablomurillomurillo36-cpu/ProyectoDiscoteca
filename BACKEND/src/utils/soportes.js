/**
 * utils/soportes.js
 * ---------------------------------------------------------------------
 * Validacion comun de soportes adjuntos (facturas, RUT, contratos...).
 * La API guarda la referencia (url) del archivo con su nombre, formato y
 * tamano: PDF, JPG o PNG de maximo 5 MB (decision del equipo: solo JSON).
 */

const formato = require('./formato');
const AppError = require('./AppError');
const MENSAJES = require('./mensajes');
const { ColectorErrores } = require('./validadores');
const { REGLAS_PROVEEDOR } = require('./constants');

function formatoDe(nombreArchivo) {
  const extension = String(nombreArchivo ?? '').split('.').pop().toLowerCase();
  return extension === 'jpeg' ? 'jpg' : extension;
}

/**
 * @returns {{ url: string, nombreArchivo: string, formato: string, tamanoBytes: number }}
 */
function validarSoporte(datos = {}, errores = new ColectorErrores(), opciones = {}) {
  const {
    formatos = REGLAS_PROVEEDOR.FORMATOS_SOPORTE,
    maximoBytes = REGLAS_PROVEEDOR.TAMANO_MAXIMO_BYTES,
    mensajeFormato = MENSAJES.PROVEEDOR.FORMATO_SOPORTE,
    mensajeTamano = MENSAJES.PROVEEDOR.TAMANO_MAXIMO
  } = opciones;
  const nombreArchivo = typeof datos.nombreArchivo === 'string' ? formato.limpiarTexto(datos.nombreArchivo) : datos.nombreArchivo;
  errores.exigirTexto('url', datos.url, { maximo: 255, patron: /^https?:\/\/\S+$/, ejemplo: 'https://...' });
  errores.exigirTexto('nombreArchivo', nombreArchivo, { maximo: 120 });
  errores.exigirEntero('tamanoBytes', datos.tamanoBytes, { minimo: 1 });
  if (!errores.tieneError('nombreArchivo') && !formatos.includes(formatoDe(nombreArchivo))) {
    errores.agregar('nombreArchivo', mensajeFormato);
  }
  errores.lanzarSiHay();
  if (Number(datos.tamanoBytes) > maximoBytes) {
    throw AppError.validacion(mensajeTamano, [{ campo: 'tamanoBytes', mensaje: mensajeTamano }]);
  }
  return { url: datos.url, nombreArchivo, formato: formatoDe(nombreArchivo), tamanoBytes: Number(datos.tamanoBytes) };
}

module.exports = { validarSoporte, formatoDe };
