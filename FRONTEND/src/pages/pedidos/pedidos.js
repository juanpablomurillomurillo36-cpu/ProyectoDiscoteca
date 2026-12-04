/** Pedidos (spec 016 · HU-112): listado con búsqueda por número o cliente y filtros. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { pedidos } from '../../services/pedidos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'pedidos.ver' });
const tabla = new TablaDatos(document.getElementById('tabla-pedidos'), { cargar: (q) => pedidos.listar(q), mensajeVacio: 'No se encontraron pedidos.' });
if (parametroUrl('cliente')) {
  tabla.fijarFiltros({ cliente: parametroUrl('cliente') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}
tabla.recargar();
