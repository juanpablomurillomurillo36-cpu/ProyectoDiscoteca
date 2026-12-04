/**
 * Átomo botón: estado "cargando" mientras dura una petición.
 * Solo cambia atributos y clases de estado (disabled, aria-busy, esta-cargando).
 * @param {HTMLButtonElement} boton
 * @param {boolean} cargando
 */
export function ponerCargando(boton, cargando) {
  if (!boton) return;
  boton.disabled = cargando;
  boton.classList.toggle('esta-cargando', cargando);
  if (cargando) boton.setAttribute('aria-busy', 'true');
  else boton.removeAttribute('aria-busy');
}
