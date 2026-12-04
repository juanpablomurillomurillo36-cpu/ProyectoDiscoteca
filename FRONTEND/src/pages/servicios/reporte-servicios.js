/** Reporte de servicios (spec 010 · HU-66): GET /reportes/servicios. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { servicios } from '../../services/servicios.service.js';

await montarPanel({ permiso: 'servicios.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => servicios.reporte({ ...f, formato: 'json' }) }).recargar();
