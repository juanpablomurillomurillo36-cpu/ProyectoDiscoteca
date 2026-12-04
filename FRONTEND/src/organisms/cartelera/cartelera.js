/**
 * Organismo cartelera: pinta los eventos clonando el <template> (vía pintarFilas)
 * y pone el texto alternativo de cada imagen con aria-label/alt ya presentes.
 */
import { pintarFilas } from '../tabla-datos/tabla-datos.js';
import { mostrarEstado } from '../../molecules/estado-carga/estado-carga.js';

export function pintarCartelera(raiz, eventos) {
  const estado = raiz.querySelector('.molecula-estado');
  pintarFilas(raiz.querySelector('[data-lista]'), eventos);
  mostrarEstado(estado, eventos.length ? 'listo' : 'vacio', 'No hay eventos programados por ahora. Vuelve pronto.');
}
