/**
 * Agenda de eventos (spec 015 · HU-99..HU-101). ?evento= filtra por evento.
 * 409 evento cancelado/finalizado, cruce de horario o actividad no editable; 422 fin ≤ inicio.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { agendaEventos, eventos } from '../../services/eventos.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { formatear } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'agenda_eventos.ver' });
const raiz = document.getElementById('tabla-actividades');
const tabla = new TablaDatos(raiz, { cargar: (q) => agendaEventos.listar(q), mensajeVacio: 'No hay actividades para estos filtros.' });
if (parametroUrl('evento')) {
  tabla.fijarFiltros({ evento: parametroUrl('evento') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}

listarTodo(eventos.listar, {})
  .then((lista) => {
    llenarOpciones(raiz.querySelector('[name="evento"]'), lista, { seleccionado: parametroUrl('evento') });
    const abiertos = lista.filter((e) => ['solicitado', 'programado', 'en_curso'].includes(e.estado));
    llenarOpciones(document.getElementById('aef-evento'), abiertos, { texto: (e) => `${e.nombre} · ${formatear(e.inicio, 'fecha')}` });
  })
  .catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-actividad'), {
  crear: (datos) => agendaEventos.crear(datos),
  actualizar: (id, datos) => agendaEventos.actualizar(id, datos),
  titulos: { crear: 'Nueva actividad', editar: 'Editar actividad' },
  notificar,
  preparar: (datos) => {
    if (datos.inicio && datos.fin && datos.fin <= datos.inicio) {
      throw Object.assign(new Error('El fin debe ser posterior al inicio.'), { detalles: [{ campo: 'fin', mensaje: 'Debe ser posterior al inicio.' }] });
    }
    return datos;
  },
  // Al crear se va al detalle para asignar personal y servicios; al editar se recarga la tabla.
  alGuardar: (r, editado) => (editado ? tabla.recargar() : location.assign(`actividad-detalle.html?id=${r.datos.id}`))
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo(parametroUrl('evento') ? { idEvento: parametroUrl('evento') } : undefined));
tabla.alAccion({ editar: (a) => dialogo.editar(a) });
tabla.recargar();
