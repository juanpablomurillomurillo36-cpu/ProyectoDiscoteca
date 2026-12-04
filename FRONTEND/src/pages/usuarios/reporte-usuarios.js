/** Reporte de usuarios (spec 002 · HU-14): GET /reportes/usuarios con rango, rol y estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { usuarios } from '../../services/usuarios.service.js';
import { roles } from '../../services/roles.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'usuarios.reporte' });
const form = document.getElementById('filtros-reporte');
roles.listar({ limit: 100 }).then(({ datos }) => llenarOpciones(form.elements.rol, datos)).catch(() => {});
montarReporte({ form, cargar: (filtros) => usuarios.reporte({ ...filtros, formato: 'json' }) }).recargar();
