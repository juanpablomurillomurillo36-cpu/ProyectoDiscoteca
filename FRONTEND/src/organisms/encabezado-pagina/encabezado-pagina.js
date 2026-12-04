/** Organismo encabezado de página: cambia título y descripción (textContent). */
export function pintarEncabezado(encabezado, { titulo, descripcion } = {}) {
  if (titulo !== undefined) encabezado.querySelector('[data-titulo]').textContent = titulo;
  const parrafo = encabezado.querySelector('[data-descripcion]');
  if (parrafo && descripcion !== undefined) parrafo.textContent = descripcion;
}
