/**
 * Organismo tarjeta: muestra u oculta la tarjeta según haya datos (hidden) y la
 * resalta con la clase de estado organismo-tarjeta--destacada.
 */
export function mostrarTarjeta(tarjeta, visible, { destacada = false } = {}) {
  tarjeta.hidden = !visible;
  tarjeta.classList.toggle('organismo-tarjeta--destacada', destacada);
}
