/**
 * services/parciales.service.js — descarga los fragmentos HTML estáticos de los
 * componentes (src/atoms|molecules|organisms/.../*.html) para incluirlos en las páginas.
 * Solo lee archivos .html FIJOS del propio frontend (no arma HTML); los guarda en caché.
 */
const cache = new Map();

/** @param {string} url URL absoluta de un archivo .html del frontend */
export function obtenerParcial(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`No se pudo cargar el componente ${url} (HTTP ${r.status})`);
        return r.text();
      })
    );
  }
  return cache.get(url);
}
