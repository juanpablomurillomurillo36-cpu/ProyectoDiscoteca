/** Reporte de ventas (spec 017 · HU-125): GET /reportes/ventas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { ventas } from '../../services/ventas.service.js';

await montarPanel({ permiso: 'ventas.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => ventas.reporte({ ...f, formato: 'json' }) }).recargar();
