/** Reporte de agenda de eventos (spec 015 · HU-104): GET /reportes/agenda-eventos con agrupación. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { agendaEventos, eventos } from '../../services/eventos.service.js';
import { listarTodo } from '../../services/api.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'agenda_eventos.reporte' });
const form = document.getElementById('filtros-reporte');
listarTodo(eventos.listar, {}).then((lista) => llenarOpciones(form.elements.evento, lista)).catch(() => {});
montarReporte({
  form,
  cargar: async (f) => {
    const r = await agendaEventos.reporte({ ...f, formato: 'json' });
    // Una fila por actividad con el nombre de su grupo (la API las anida por grupo).
    return { ...r, datos: { ...r.datos, filas: r.datos.grupos.flatMap((g) => g.actividades.map((a) => ({ grupo: g.grupo, ...a }))) } };
  }
}).recargar();
