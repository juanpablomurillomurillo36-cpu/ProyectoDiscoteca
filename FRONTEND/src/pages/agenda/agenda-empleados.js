/**
 * Agenda de empleados (spec 012 · HU-76..HU-79). Vista día/semana/mes/lista.
 * Sin agenda_empleados.todas solo se ve y programa la agenda propia (RN-20).
 * 409 cruce de horario o actividad no pendiente; 422 fin ≤ inicio o más de 24 h.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { agendaEmpleados, empleados } from '../../services/empleados.service.js';
import { servicios } from '../../services/servicios.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'agenda_empleados.ver' });

const raiz = document.getElementById('tabla-agenda');
const filtros = raiz.querySelector('[data-filtros]');
filtros.elements.fecha.value = new Date().toLocaleDateString('en-CA');
const tabla = new TablaDatos(raiz, {
  cargar: (q) => agendaEmpleados.listar({ ...q, sort: undefined, fecha: q.vista === 'lista' ? undefined : q.fecha }),
  mensajeVacio: 'No hay actividades programadas para esos criterios.'
});
// El filtro "Fecha" no aplica a la vista "Todas".
const alternarFecha = () => { filtros.elements.fecha.disabled = filtros.elements.vista.value === 'lista'; };
filtros.elements.vista.addEventListener('change', alternarFecha);
alternarFecha();

if (sesion.tienePermiso('agenda_empleados.todas') && sesion.tienePermiso('empleados.ver')) {
  listarTodo(empleados.listar, { estado: 'activo' })
    .then((lista) => {
      llenarOpciones(filtros.elements.empleado, lista, { texto: 'nombreCompleto', seleccionado: parametroUrl('empleado') });
      llenarOpciones(document.getElementById('act-emp'), lista, { texto: 'nombreCompleto' });
      if (parametroUrl('empleado')) {
        filtros.elements.vista.value = 'lista';
        alternarFecha();
        tabla.recargar();
      }
    })
    .catch(() => {});
}
servicios.listar({ estado: 'activo', limit: 100 }).then(({ datos }) => llenarOpciones(document.getElementById('act-serv'), datos)).catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-actividad'), {
  crear: (datos) => agendaEmpleados.crear(datos),
  actualizar: (id, datos) => agendaEmpleados.actualizar(id, datos),
  titulos: { crear: 'Programar actividad', editar: 'Editar actividad' },
  notificar,
  preparar: (datos) => {
    if (datos.inicio && datos.fin && datos.fin <= datos.inicio) {
      throw Object.assign(new Error('El fin debe ser posterior al inicio.'), { detalles: [{ campo: 'fin', mensaje: 'Debe ser posterior al inicio.' }] });
    }
    return datos;
  },
  alGuardar: () => tabla.recargar()
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());

const transicion = (estado, verbo) => (a) =>
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${verbo} actividad`,
    mensaje: `¿Marcar «${a.titulo}» de ${a.empleado?.nombreCompleto ?? 'este empleado'} como ${estado}?`,
    textoConfirmar: verbo,
    peligro: estado === 'cancelada',
    accion: () => agendaEmpleados.cambiarEstado(a.id, { estado }),
    alTerminar: () => tabla.recargar()
  });

// Editar abre la actividad vigente del servidor (GET /agenda-empleados/:id).
async function editar(fila, boton) {
  boton.disabled = true;
  try {
    const { datos: a } = await agendaEmpleados.obtener(fila.id);
    dialogo.editar({ ...a, inicio: a.inicio?.slice(0, 16), fin: a.fin?.slice(0, 16) });
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
  } finally {
    boton.disabled = false;
  }
}
tabla.alAccion({ editar, completar: transicion('completada', 'Completar'), cancelar: transicion('cancelada', 'Cancelar') });
if (!parametroUrl('empleado') || !sesion.tienePermiso('agenda_empleados.todas')) tabla.recargar();
