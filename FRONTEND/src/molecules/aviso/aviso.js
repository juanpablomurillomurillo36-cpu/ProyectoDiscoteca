/**
 * Molécula aviso: muestra un aviso ya maquetado con su tipo (clase de estado) y texto.
 * @param {HTMLElement} aviso .molecula-aviso con un .molecula-aviso__texto dentro
 * @param {'exito'|'error'|'info'|'advertencia'} tipo
 * @param {string} texto
 */
const TIPOS = ['exito', 'error', 'info', 'advertencia'];

export function mostrarAviso(aviso, tipo, texto) {
  if (!aviso) return;
  for (const t of TIPOS) aviso.classList.toggle(`molecula-aviso--${t}`, t === tipo);
  aviso.querySelector('.molecula-aviso__texto').textContent = texto;
  aviso.hidden = false;
}

export function ocultarAviso(aviso) {
  if (aviso) aviso.hidden = true;
}
