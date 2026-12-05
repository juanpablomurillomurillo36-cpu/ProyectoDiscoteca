/**
 * Organismo: selector de acciones agrupadas por módulo (permisos de un paquete o de un rol nuevo).
 * El HTML de cada página trae el <fieldset data-selector-acciones> con sus <template>;
 * aquí solo se clonan los grupos y las casillas, se cuentan las marcadas y se filtran.
 */
import { pintarFilas } from '../tabla-datos/tabla-datos.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';

/** [{ modulo, descripcion, ... }] -> [{ modulo, titulo, total, permisos }] ordenado por título. */
export function agruparPorModulo(lista) {
  const grupos = new Map();
  for (const permiso of lista) {
    if (!grupos.has(permiso.modulo)) grupos.set(permiso.modulo, { modulo: permiso.modulo, titulo: textoLegible(permiso.modulo), permisos: [] });
    grupos.get(permiso.modulo).permisos.push(permiso);
  }
  return [...grupos.values()].map((g) => ({ ...g, total: g.permisos.length })).sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
}

/** Actualiza los contadores "marcadas/total" de cada grupo y el total general. */
export function contarMarcadas(raiz) {
  let total = 0;
  raiz.querySelectorAll('[data-grupo-acciones]').forEach((grupo) => {
    const marcadas = grupo.querySelectorAll('input[type="checkbox"]:checked').length;
    grupo.querySelector('[data-marcadas]').textContent = String(marcadas);
    total += marcadas;
  });
  const general = raiz.querySelector('[data-total-marcadas]');
  if (general) general.textContent = String(total);
}

/** Pinta los grupos y deja marcadas las acciones con id en `marcadas`. */
export function pintarSelector(raiz, lista, marcadas = []) {
  const elegidas = new Set(marcadas.map(String));
  pintarFilas(raiz.querySelector('[data-grupos]'), agruparPorModulo(lista), (nodo, grupo) => {
    pintarFilas(nodo.querySelector('[data-lista]'), grupo.permisos, (casilla, permiso) => {
      casilla.querySelector('input').checked = elegidas.has(String(permiso.id));
    });
  });
  contarMarcadas(raiz);
}

/** Marca en el selector ya pintado exactamente los ids dados. */
export function marcarSelector(raiz, ids = []) {
  const elegidas = new Set(ids.map(String));
  raiz.querySelectorAll('[data-grupos] input[type="checkbox"]').forEach((c) => { c.checked = elegidas.has(c.value); });
  contarMarcadas(raiz);
}

/** Botones Todos/Ninguno por grupo, contador y búsqueda por texto. */
export function conectarSelector(raiz) {
  raiz.addEventListener('change', () => contarMarcadas(raiz));
  raiz.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-marcar]');
    if (!boton) return;
    boton.closest('[data-grupo-acciones]').querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = boton.value === 'todos'; });
    contarMarcadas(raiz);
  });
  raiz.querySelector('[data-filtro-acciones]')?.addEventListener('input', (evento) => {
    const texto = evento.target.value.trim().toLowerCase();
    raiz.querySelectorAll('[data-grupo-acciones]').forEach((grupo) => {
      let visibles = 0;
      grupo.querySelectorAll('.atomo-casilla').forEach((casilla) => {
        const coincide = texto === '' || casilla.textContent.toLowerCase().includes(texto) || grupo.querySelector('summary').textContent.toLowerCase().includes(texto);
        casilla.hidden = !coincide;
        if (coincide) visibles += 1;
      });
      grupo.hidden = visibles === 0;
    });
  });
}
