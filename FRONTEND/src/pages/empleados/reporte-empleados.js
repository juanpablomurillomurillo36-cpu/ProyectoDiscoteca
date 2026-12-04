/** Reporte de empleados (spec 011 · HU-75): GET /reportes/empleados. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { empleados, categoriasEmpleados } from '../../services/empleados.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'empleados.reporte' });
const form = document.getElementById('filtros-reporte');
categoriasEmpleados.listar({ limit: 100 }).then(({ datos }) => llenarOpciones(form.elements.categoria, datos)).catch(() => {});
montarReporte({ form, cargar: (f) => empleados.reporte({ ...f, formato: 'json' }) }).recargar();
