/**
 * services/parciales.service.js — descarga los fragmentos HTML estáticos de los
 * componentes (src/atoms|molecules|organisms/.../*.html) para incluirlos en las páginas.
 * Solo lee archivos .html FIJOS del propio frontend (no arma HTML); los guarda en caché.
 */
const cache = new Map();

/*
 * Live Server (VS Code) inyecta su script de recarga en todo .html que sirve: antes de
 * </body> o, si no lo hay, antes de CADA </svg>, y entonces corta el archivo porque solo
 * suma una inyección al tamaño. Por eso cada parcial empieza con un comentario que
 * contiene </body> (una sola inyección, dentro del comentario) y aquí se quita esa
 * inyección para que el fragmento quede igual al archivo.
 */
const INYECCION_LIVE_SERVER = /<!-- Code injected by live-server -->\s*<script>[\s\S]*?<\/script>/g;

/** @param {string} url URL absoluta de un archivo .html del frontend */
export function obtenerParcial(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url).then(async (respuesta) => {
        if (!respuesta.ok) throw new Error(`No se pudo cargar el componente ${url} (HTTP ${respuesta.status})`);
        return (await respuesta.text()).replace(INYECCION_LIVE_SERVER, '');
      })
    );
  }
  return cache.get(url);
}
