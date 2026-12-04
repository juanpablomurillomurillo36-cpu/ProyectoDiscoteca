/**
 * Ventas (spec 017 · HU-122, HU-124): listado con filtros y orden; selección de ventas pagadas
 * para ver e imprimir sus comprobantes juntos (POST /ventas/comprobantes; 409 si alguna no está pagada).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { incluirParciales } from '../../templates/parciales.js';
import { ventas } from '../../services/ventas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { abrirModal } from '../../organisms/modal/modal.js';
import { pintarComprobante } from '../../organisms/comprobante/comprobante.js';
import { mostrarAviso, ocultarAviso } from '../../molecules/aviso/aviso.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { marcar } from '../../atoms/casilla/casilla.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'ventas.ver' });
const raiz = document.getElementById('tabla-ventas');
const tabla = new TablaDatos(raiz, { cargar: (q) => ventas.listar(q), mensajeVacio: 'No se encontraron ventas.' });
if (parametroUrl('cliente')) {
  tabla.fijarFiltros({ cliente: parametroUrl('cliente') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}

// ---- selección (se conserva al cambiar de página)
const seleccion = new Set();
const boton = document.querySelector('[data-imprimir-seleccion]');
const cantidad = document.querySelector('[data-cantidad-seleccion]');
const actualizarBoton = () => {
  cantidad.textContent = String(seleccion.size);
  boton.disabled = seleccion.size === 0;
};
const cuerpo = raiz.querySelector('[data-seleccion]');
cuerpo.addEventListener('change', (e) => {
  const casilla = e.target.closest('[data-seleccionar]');
  if (!casilla) return;
  if (casilla.checked) seleccion.add(casilla.value);
  else seleccion.delete(casilla.value);
  actualizarBoton();
});
// Al repintar la tabla se marcan de nuevo las casillas ya elegidas.
new MutationObserver(() => cuerpo.querySelectorAll('[data-seleccionar]').forEach((c) => marcar(c, seleccion.has(c.value)))).observe(cuerpo, { childList: true });

// ---- comprobantes juntos
const dialogo = document.getElementById('dialogo-comprobantes');
const contenedor = dialogo.querySelector('[data-comprobantes]');
const aviso = dialogo.querySelector('.molecula-aviso');
boton.addEventListener('click', async () => {
  ponerCargando(boton, true);
  ocultarAviso(aviso);
  contenedor.querySelectorAll(':scope > :not(template)').forEach((n) => n.remove());
  try {
    const { datos } = await ventas.comprobantes([...seleccion].map(Number));
    const plantilla = contenedor.querySelector(':scope > template');
    datos.forEach(() => contenedor.append(plantilla.content.cloneNode(true)));
    await incluirParciales(contenedor);
    [...contenedor.querySelectorAll(':scope > [data-parcial]')].forEach((nodo, i) => pintarComprobante(nodo, datos[i]));
  } catch (error) {
    mostrarAviso(aviso, 'error', error.mensajeUsuario);
  } finally {
    ponerCargando(boton, false);
    actualizarBoton();
    abrirModal(dialogo);
  }
});
dialogo.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
tabla.recargar();
