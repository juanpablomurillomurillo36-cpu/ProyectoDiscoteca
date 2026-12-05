/** Detalle de reserva (spec 013 · HU-83..HU-86): datos, servicios con descuento VIP y acciones. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { reservas } from '../../services/reservas.service.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { accionesReserva } from './acciones-reserva.js';

await montarPanel({ permiso: 'reservas.ver', titulo: 'Detalle de reserva' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
let reserva = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  // Encabezado (GET /reservas/:id) y líneas (GET /reservas/:id/detalles) en paralelo.
  cargar: () =>
    Promise.all([reservas.obtener(id), reservas.detalles(id)]).then(([registro, lineas]) => ({ ...registro, datos: { ...registro.datos, servicios: lineas.datos } })),
  pintar: ({ datos }) => {
    reserva = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});
main.querySelector('[data-aviso-guardada]').hidden = parametroUrl('guardada') !== '1';

const acciones = accionesReserva(() => bloque.recargar());
const alEliminar = accionesReserva(() => location.assign('reservas.html')).eliminar;
main.querySelector('[data-acciones-reserva]').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton || !reserva) return;
  (boton.dataset.accion === 'eliminar' ? alEliminar : acciones[boton.dataset.accion])(reserva);
});
bloque.recargar();
