/** Reporte del programa de puntos (spec 019 · HU-138): GET /reportes/puntos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { puntos } from '../../services/puntos.service.js';

await montarPanel({ permiso: 'programa_puntos.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => puntos.reporte({ ...f, formato: 'json' }) }).recargar();
