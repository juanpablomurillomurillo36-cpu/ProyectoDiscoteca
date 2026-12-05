/**
 * Agenda de eventos (spec 015 · HU-99..HU-101). ?evento= filtra por evento.
 * 409 evento cancelado/finalizado, cruce de horario o actividad no editable; 422 fin ≤ inicio.
 * 2026-12-05: «Nueva actividad» incluye empleados y servicios. Se crea la actividad (POST) y luego
 * se guardan las asignaciones (PUT …/asignaciones); si hay un cruce, la actividad ya quedó creada y el
 * detalle muestra el aviso. Sin agenda_eventos.todas la API solo devuelve las actividades propias.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { agendaEventos, eventos } from '../../services/eventos.service.js';
import { empleados } from '../../services/empleados.service.js';
import { servicios } from '../../services/servicios.service.js';
import { sesion } from '../../services/sesion.service.js';
import { pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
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

const dialogoEl = document.getElementById('dialogo-actividad');
const asignarAlCrear = dialogoEl.querySelector('[data-asignar-al-crear]');
if (sesion.tienePermiso('agenda_eventos.asignar')) {
  Promise.all([
    sesion.tienePermiso('empleados.ver') ? listarTodo(empleados.listar, { estado: 'activo' }).catch(() => []) : [],
    servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => r.datos).catch(() => [])
  ]).then(([opcionesEmpleados, opcionesServicios]) => pintarListas(asignarAlCrear, { opcionesEmpleados, opcionesServicios }));
}

/** Crea la actividad y después guarda las asignaciones; un fallo al asignar no deshace la actividad. */
async function crearConAsignaciones({ empleados: idsEmpleados = [], servicios: idsServicios = [], ...actividad }) {
  const respuesta = await agendaEventos.crear(actividad);
  if (!idsEmpleados.length && !idsServicios.length) return respuesta;
  try {
    await agendaEventos.asignar(respuesta.datos.id, { empleados: idsEmpleados, servicios: idsServicios });
    return respuesta;
  } catch (error) {
    return { ...respuesta, avisoAsignacion: error.mensajeUsuario ?? error.message };
  }
}

const detalleDe = (r) => `actividad-detalle.html?id=${r.datos.id}${r.avisoAsignacion ? `&cruce=${encodeURIComponent(r.avisoAsignacion)}` : ''}`;
const dialogo = dialogoFormulario(dialogoEl, {
  crear: crearConAsignaciones,
  actualizar: (id, datos) => agendaEventos.actualizar(id, datos),
  titulos: { crear: 'Nueva actividad', editar: 'Editar actividad' },
  notificar,
  preparar: (datos) => {
    if (datos.inicio && datos.fin && datos.fin <= datos.inicio) {
      throw Object.assign(new Error('El fin debe ser posterior al inicio.'), { detalles: [{ campo: 'fin', mensaje: 'Debe ser posterior al inicio.' }] });
    }
    return datos;
  },
  // Al crear se va al detalle (con el aviso de cruce si lo hubo); al editar se recarga la tabla.
  alGuardar: (r, editado) => (editado ? tabla.recargar() : location.assign(detalleDe(r)))
});
document.querySelector('[data-nuevo]').addEventListener('click', () => {
  asignarAlCrear.hidden = !sesion.tienePermiso('agenda_eventos.asignar');
  dialogo.nuevo(parametroUrl('evento') ? { idEvento: parametroUrl('evento') } : undefined);
});
tabla.alAccion({
  editar: (a) => {
    asignarAlCrear.hidden = true; // las asignaciones de una actividad existente se cambian en su detalle
    dialogo.editar(a);
  }
});
tabla.recargar();
