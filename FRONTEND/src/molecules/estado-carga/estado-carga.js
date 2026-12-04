/**
 * Molécula estado de carga: muestra el bloque "cargando", "vacio" o "error" que ya
 * existe en el HTML; "listo" oculta la molécula completa.
 * @param {HTMLElement} estado .molecula-estado
 * @param {'cargando'|'vacio'|'error'|'listo'} cual
 * @param {string} [mensaje] texto para "vacio" o "error"
 */
export function mostrarEstado(estado, cual, mensaje) {
  if (!estado) return;
  estado.hidden = cual === 'listo';
  estado.setAttribute('aria-busy', String(cual === 'cargando'));
  estado.querySelectorAll('[data-bloque]').forEach((bloque) => {
    bloque.hidden = bloque.dataset.bloque !== cual;
  });
  if (mensaje && (cual === 'vacio' || cual === 'error')) estado.querySelector(`[data-texto="${cual}"]`).textContent = mensaje;
}

/** El botón "Reintentar" del bloque de error. */
export function alReintentar(estado, accion) {
  estado?.querySelector('[data-reintentar]')?.addEventListener('click', accion);
}
