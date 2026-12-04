/**
 * Átomo ícono: pone el href de cada <use data-icono="i-x"> apuntando al sprite.
 * La ruta se resuelve con import.meta.url, así funciona desde cualquier carpeta.
 */
const SPRITE = new URL('../../../assets/img/iconos.svg', import.meta.url).href;

export function resolverIconos(raiz = document) {
  raiz.querySelectorAll('use[data-icono]').forEach((uso) => uso.setAttribute('href', `${SPRITE}#${uso.dataset.icono}`));
}

/** Cambia el ícono de un <svg class="atomo-icono"> ya maquetado. */
export function cambiarIcono(svg, nombre) {
  svg?.querySelector('use')?.setAttribute('href', `${SPRITE}#${nombre}`);
}
