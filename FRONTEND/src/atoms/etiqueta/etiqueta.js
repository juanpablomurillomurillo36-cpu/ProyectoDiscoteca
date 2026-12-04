/**
 * Átomo etiqueta: marca o desmarca una etiqueta como obligatoria según su campo.
 * @param {HTMLLabelElement} etiqueta
 * @param {boolean} requerida
 */
export function marcarRequerida(etiqueta, requerida) {
  etiqueta?.classList.toggle('atomo-etiqueta--requerida', requerida);
}
