/**
 * Organismo comprobante: rellena el parcial comprobante.html con los datos de
 * GET /ventas/:id/comprobante o POST /ventas/comprobantes. No crea nodos: las filas
 * de ítems salen del <template> del parcial.
 */
import { rellenar } from '../../atoms/dato/dato.js';
import { pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';

export function pintarComprobante(raiz, datos) {
  rellenar(raiz, datos);
  pintarListas(raiz, datos);
}
