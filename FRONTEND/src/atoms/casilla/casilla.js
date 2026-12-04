/** Átomo casilla: marca/desmarca sin disparar lógica de negocio. */
export function marcar(casilla, marcada) {
  if (casilla) casilla.checked = Boolean(marcada);
}
