/** Detalle de empleado (spec 011 · HU-72): datos, usuario, historial y próximas actividades (spec 012). */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { empleados, agendaEmpleados } from '../../services/empleados.service.js';
import { sesion } from '../../services/sesion.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'empleados.ver', titulo: 'Detalle de empleado' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const hoy = new Date().toLocaleDateString('en-CA');

bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => empleados.obtener(id),
  pintar: ({ datos }) => {
    rellenar(main, datos);
    pintarListas(main, datos);
    if (sesion.tienePermiso('agenda_empleados.ver')) {
      new TablaDatos(document.getElementById('tabla-turnos'), {
        cargar: (q) => agendaEmpleados.listar({ ...q, vista: 'lista', empleado: id, desde: hoy, estado: 'programada', limit: 10 }),
        mensajeVacio: 'No tiene actividades programadas.'
      }).recargar();
    }
  }
}).recargar();
