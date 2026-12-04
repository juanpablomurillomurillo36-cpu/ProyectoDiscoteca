/** Reporte de pedidos (spec 016 · HU-116): GET /reportes/pedidos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { pedidos } from '../../services/pedidos.service.js';

await montarPanel({ permiso: 'pedidos.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => pedidos.reporte({ ...f, formato: 'json' }) }).recargar();
