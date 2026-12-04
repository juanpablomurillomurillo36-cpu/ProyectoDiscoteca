/** Reporte de compras (spec 006 · HU-37): GET /reportes/compras por periodo, proveedor y estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { compras } from '../../services/compras.service.js';
import { proveedores } from '../../services/proveedores.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'compras.reporte' });
const form = document.getElementById('filtros-reporte');
proveedores.listar({ limit: 100 }).then(({ datos }) => llenarOpciones(form.elements.proveedor, datos, { texto: 'razonSocial' })).catch(() => {});
montarReporte({ form, cargar: (f) => compras.reporte({ ...f, formato: 'json' }) }).recargar();
