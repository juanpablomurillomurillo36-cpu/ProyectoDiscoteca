/** Reporte de proveedores (spec 004 · HU-24): GET /reportes/proveedores. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { proveedores } from '../../services/proveedores.service.js';

await montarPanel({ permiso: 'proveedores.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => proveedores.reporte({ ...f, formato: 'json' }) }).recargar();
