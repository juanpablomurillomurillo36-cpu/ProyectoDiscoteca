/** Reporte de agenda de empleados (spec 012 · HU-80): GET /reportes/agenda-empleados. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { agendaEmpleados, empleados } from '../../services/empleados.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'agenda_empleados.reporte' });
const form = document.getElementById('filtros-reporte');
if (sesion.tienePermiso('agenda_empleados.todas') && sesion.tienePermiso('empleados.ver')) {
  listarTodo(empleados.listar, {}).then((lista) => llenarOpciones(form.elements.empleado, lista, { texto: 'nombreCompleto' })).catch(() => {});
}
montarReporte({ form, cargar: (f) => agendaEmpleados.reporte({ ...f, formato: 'json' }) }).recargar();
