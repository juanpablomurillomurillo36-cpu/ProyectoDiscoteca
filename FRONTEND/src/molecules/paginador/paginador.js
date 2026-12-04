/**
 * Molécula paginador: pinta meta { total, pagina, limite, devueltos, totalPaginas,
 * hayPaginaSiguiente, hayPaginaAnterior } de la API.
 */
export function pintarPaginador(paginador, meta) {
  if (!paginador) return;
  if (!meta) {
    paginador.hidden = true;
    return;
  }
  const desde = meta.total === 0 ? 0 : (meta.pagina - 1) * meta.limite + 1;
  const hasta = desde === 0 ? 0 : desde + meta.devueltos - 1;
  paginador.hidden = false;
  paginador.querySelector('[data-texto="resumen"]').textContent = meta.total === 0 ? 'Sin resultados' : `Mostrando ${desde}–${hasta} de ${meta.total}`;
  paginador.querySelector('[data-texto="pagina"]').textContent = `Página ${meta.pagina} de ${Math.max(meta.totalPaginas, 1)}`;
  paginador.querySelector('[data-pagina="anterior"]').disabled = !meta.hayPaginaAnterior;
  paginador.querySelector('[data-pagina="siguiente"]').disabled = !meta.hayPaginaSiguiente;
}

/** @param {(paso:number) => void} alCambiar recibe -1 o +1 */
export function alCambiarPagina(paginador, alCambiar) {
  paginador?.querySelector('[data-pagina="anterior"]').addEventListener('click', () => alCambiar(-1));
  paginador?.querySelector('[data-pagina="siguiente"]').addEventListener('click', () => alCambiar(1));
}
