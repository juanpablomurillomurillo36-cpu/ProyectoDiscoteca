/** Átomo cargador: muestra u oculta un indicador ya maquetado. */
export function mostrarCargador(cargador, visible) {
  if (cargador) cargador.hidden = !visible;
}
