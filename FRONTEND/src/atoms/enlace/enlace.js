/**
 * Átomo enlace: lee parámetros de la URL actual (p. ej. ?id=5 de una página de detalle).
 * @param {string} nombre
 * @returns {string|null}
 */
export function parametroUrl(nombre) {
  return new URLSearchParams(location.search).get(nombre);
}

/** Pone el href de un enlace ya maquetado. */
export function apuntar(enlace, href) {
  if (enlace) enlace.setAttribute('href', href);
}

/**
 * Descarga un texto (p. ej. CSV) usando un <a download hidden> ya maquetado en la página:
 * solo se le asigna el href (URL temporal del archivo) y se hace clic.
 */
export function descargarTexto(enlace, texto, tipo = 'text/csv;charset=utf-8') {
  if (!enlace) return;
  const url = URL.createObjectURL(new Blob(['\ufeff', texto], { type: tipo }));
  enlace.setAttribute('href', url);
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Filas [[a, b], …] → texto CSV (separado por ; para Excel en español). */
export function aCsv(filas) {
  const celda = (v) => {
    const texto = v === null || v === undefined ? '' : String(v);
    return /[";\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
  };
  return filas.map((fila) => fila.map(celda).join(';')).join('\r\n');
}
