/**
 * Átomo título: cambia el título visible y el de la pestaña del navegador.
 * @param {HTMLElement} elemento
 * @param {string} texto
 */
export function ponerTitulo(elemento, texto, nombreApp = 'Ibiza Night Club') {
  if (elemento) elemento.textContent = texto;
  const titulo = document.querySelector('title');
  if (titulo) titulo.textContent = `${texto} · ${nombreApp}`;
}
