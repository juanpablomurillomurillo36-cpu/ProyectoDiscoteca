/** Reservas (spec 013 · HU-83..HU-86): listado con filtros y acciones de estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { reservas } from '../../services/reservas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { accionesReserva } from './acciones-reserva.js';

await montarPanel({ permiso: 'reservas.ver' });
const tabla = new TablaDatos(document.getElementById('tabla-reservas'), { cargar: (q) => reservas.listar(q), mensajeVacio: 'No se encontraron reservas.' });
if (parametroUrl('cliente')) {
  tabla.fijarFiltros({ cliente: parametroUrl('cliente') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}
tabla.alAccion(accionesReserva(() => tabla.recargar()));
tabla.recargar();
