/**
 * templates/parciales.js — incluye los parciales del sitio.
 * Un <div data-parcial="nombre"> se reemplaza por el contenido del archivo .html FIJO
 * que indica el mapa (fetch + innerHTML de un archivo del propio frontend, nunca HTML
 * armado en JS). Repite hasta que no quedan parciales (un parcial puede incluir otro).
 */
import { obtenerParcial } from '../services/parciales.service.js';

const ruta = (relativa) => new URL(relativa, import.meta.url).href;

const PARCIALES = Object.freeze({
  'estado-carga': ruta('../molecules/estado-carga/estado-carga.html'),
  paginador: ruta('../molecules/paginador/paginador.html'),
  'menu-lateral': ruta('../organisms/menu-lateral/menu-lateral.html'),
  'barra-superior': ruta('../organisms/barra-superior/barra-superior.html'),
  'modal-confirmacion': ruta('../organisms/modal/modal.html'),
  notificacion: ruta('../organisms/notificacion/notificacion.html'),
  'cabecera-publica': ruta('../organisms/cabecera-publica/cabecera-publica.html'),
  'pie-publico': ruta('../organisms/pie-publico/pie-publico.html'),
  'campos-cliente': ruta('../organisms/campos-cliente/campos-cliente.html'),
  'vinculo-telegram': ruta('../organisms/vinculo-telegram/vinculo-telegram.html'),
  comprobante: ruta('../organisms/comprobante/comprobante.html'),
  'selector-acciones': ruta('../organisms/selector-acciones/selector-acciones.html')
});

export async function incluirParciales(raiz = document.body) {
  for (let vuelta = 0; vuelta < 4; vuelta += 1) {
    const pendientes = [...raiz.querySelectorAll('[data-parcial]:empty')];
    if (pendientes.length === 0) return;
    await Promise.all(
      pendientes.map(async (contenedor) => {
        const url = PARCIALES[contenedor.dataset.parcial];
        if (!url) throw new Error(`Parcial desconocido: ${contenedor.dataset.parcial}`);
        contenedor.innerHTML = await obtenerParcial(url);
      })
    );
  }
}
