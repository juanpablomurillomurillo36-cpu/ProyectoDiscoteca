/**
 * Actividad de un evento (spec 015 · HU-100, HU-102, HU-103, HU-105): datos, transiciones,
 * asignación de empleados y servicios (409 cruce o inactivo) y recordatorios programados.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { agendaEventos } from '../../services/eventos.service.js';
import { empleados } from '../../services/empleados.service.js';
import { servicios } from '../../services/servicios.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { marcar } from '../../atoms/casilla/casilla.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'agenda_eventos.ver', titulo: 'Actividad del evento' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const form = document.getElementById('form-asignaciones');
const puedeAsignar = sesion.tienePermiso('agenda_eventos.asignar');
let actividad = null;

// Opciones de asignación (solo si se puede asignar): se cargan una vez.
const opciones = puedeAsignar
  ? Promise.all([
      sesion.tienePermiso('empleados.ver') ? listarTodo(empleados.listar, { estado: 'activo' }) : [],
      servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => r.datos)
    ]).catch(() => [[], []])
  : Promise.resolve([[], []]);

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: async () => {
    // Actividad, sus servicios asignados (GET /agenda-eventos/:id/servicios) y sus notificaciones.
    const [r, asignados, notif, [opcionesEmpleados, opcionesServicios]] = await Promise.all([
      agendaEventos.obtener(id),
      agendaEventos.servicios(id),
      agendaEventos.notificaciones(id).catch(() => ({ datos: [] })),
      opciones
    ]);
    return { ...r, datos: { ...r.datos, servicios: asignados.datos, notificaciones: notif.datos ?? [], opcionesEmpleados, opcionesServicios } };
  },
  pintar: ({ datos }) => {
    actividad = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
    const asignados = { empleados: datos.empleados.map((e) => String(e.idEmpleado)), servicios: datos.servicios.map((s) => String(s.idServicio)) };
    const editable = ['programada', 'en_progreso'].includes(datos.estado);
    form.querySelectorAll('input[type="checkbox"]').forEach((c) => {
      marcar(c, asignados[c.name].includes(c.value));
      c.disabled = !editable;
    });
    form.querySelector('button[type="submit"]').disabled = !editable;
  }
});

// 2026-12-05: viene de «Nueva actividad» y las asignaciones no se pudieron guardar (p. ej. un cruce).
if (parametroUrl('cruce')) {
  mostrarAviso(form.querySelector('.molecula-aviso'), 'advertencia', `La actividad quedó creada, pero no se guardaron las asignaciones: ${parametroUrl('cruce').replace(/\.?$/, '.')} Ajuste el personal aquí.`);
}

conectarFormulario(form, {
  enviar: (datos) => agendaEventos.asignar(id, { empleados: datos.empleados ?? [], servicios: datos.servicios ?? [] }),
  mostrarExito: false,
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});

main.querySelector('[data-transiciones]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-estado]');
  if (!boton || !actividad) return;
  const estado = boton.dataset.estado;
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${boton.textContent.trim()} actividad`,
    mensaje: `«${actividad.titulo}» pasará a «${textoLegible(estado)}».`,
    textoConfirmar: boton.textContent.trim(),
    peligro: estado === 'cancelada',
    accion: () => agendaEventos.cambiarEstado(id, { estado }),
    alTerminar: () => bloque.recargar()
  });
});
bloque.recargar();
