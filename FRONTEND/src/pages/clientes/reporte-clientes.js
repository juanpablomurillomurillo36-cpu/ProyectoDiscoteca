/** Reporte de clientes (spec 007 · HU-46): GET /reportes/clientes. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientes, categoriasClientes } from '../../services/clientes.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'clientes.reporte' });
const form = document.getElementById('filtros-reporte');
categoriasClientes.listar({ limit: 100 }).then(({ datos }) => llenarOpciones(form.elements.categoria, datos)).catch(() => {});
montarReporte({ form, cargar: (f) => clientes.reporte({ ...f, formato: 'json' }) }).recargar();
