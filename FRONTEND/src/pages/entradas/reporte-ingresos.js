/** Reporte de afluencia (spec 009 · HU-60): GET /reportes/ingresos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { ingresos } from '../../services/entradas.service.js';

await montarPanel({ permiso: 'ingresos.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => ingresos.reporte({ ...f, formato: 'json' }) }).recargar();
