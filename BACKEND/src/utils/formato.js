/**
 * utils/formato.js
 * ---------------------------------------------------------------------
 * Funciones puras para limpiar los datos que llegan en la peticion.
 */

/** Quita espacios sobrantes; devuelve null si queda vacio. */
function limpiarTexto(valor) {
  if (valor === null || valor === undefined) return null;
  const texto = String(valor).trim().replace(/\s+/g, ' ');
  return texto.length === 0 ? null : texto;
}

/** "12" -> 12; cualquier cosa que no sea un entero -> null. */
function aEnteroONulo(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const texto = String(valor).trim();
  if (!/^[+-]?\d+$/.test(texto)) return null;
  return Number.parseInt(texto, 10);
}

/** Copia solo los campos permitidos (evita que el cliente envie columnas extra). */
function soloCamposPermitidos(objeto, camposPermitidos) {
  const resultado = {};
  if (objeto === null || typeof objeto !== 'object') return resultado;
  for (const campo of camposPermitidos) {
    if (Object.hasOwn(objeto, campo)) {
      resultado[campo] = objeto[campo];
    }
  }
  return resultado;
}

function estaVacio(objeto) {
  return objeto === null || objeto === undefined || typeof objeto !== 'object' || Object.keys(objeto).length === 0;
}

module.exports = { limpiarTexto, aEnteroONulo, soloCamposPermitidos, estaVacio };
