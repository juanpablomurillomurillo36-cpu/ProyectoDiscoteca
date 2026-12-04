/** Reporte de inventario (spec 005 · HU-31): GET /reportes/inventario. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { productos } from '../../services/productos.service.js';

await montarPanel({ permiso: 'productos.reporte' });
montarReporte({ form: document.getElementById('filtros-reporte'), cargar: (f) => productos.reporte({ ...f, formato: 'json' }) }).recargar();
