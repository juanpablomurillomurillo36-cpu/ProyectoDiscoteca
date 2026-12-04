/** Reporte de reservas (spec 013 · HU-87): GET /reportes/reservas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { reservas } from '../../services/reservas.service.js';

await montarPanel({ permiso: 'reservas.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => reservas.reporte({ ...f, formato: 'json' }) }).recargar();
