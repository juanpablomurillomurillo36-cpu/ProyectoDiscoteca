/**
 * Detalle de ficha técnica (spec 014 · HU-95, HU-97): checklist de servicios (PATCH por servicio),
 * transiciones de estado (409 con la lista de servicios pendientes al completar) e historial.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { fichasTecnicas } from '../../services/eventos.service.js';
import { sesion } from '../../services/sesion.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { marcar } from '../../atoms/casilla/casilla.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'fichas_tecnicas.ver', titulo: 'Ficha técnica' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const tablaServicios = main.querySelector('[data-servicios]');
let ficha = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => fichasTecnicas.obtener(id),
  pintar: ({ datos }) => {
    ficha = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
    const editable = ['pendiente', 'en_proceso'].includes(datos.estado) && sesion.tienePermiso('fichas_tecnicas.editar');
    tablaServicios.querySelectorAll('[data-registrar-servicio]').forEach((casilla) => {
      const servicio = datos.servicios.find((s) => String(s.idServicio) === casilla.value);
      marcar(casilla, Boolean(servicio?.registrado));
      casilla.disabled = !editable;
    });
  }
});

tablaServicios.addEventListener('change', async (e) => {
  const casilla = e.target.closest('[data-registrar-servicio]');
  if (!casilla) return;
  casilla.disabled = true;
  try {
    const r = await fichasTecnicas.registrarServicio(id, casilla.value, casilla.checked);
    notificar(r.mensaje);
    bloque.recargar();
  } catch (error) {
    marcar(casilla, !casilla.checked);
    casilla.disabled = false;
    notificar(error.mensajeUsuario, 'error');
  }
});

main.querySelector('[data-transiciones]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-estado]');
  if (!boton || !ficha) return;
  const estado = boton.dataset.estado;
  cambiarEstado({
    confirmar,
    notificar,
    titulo: boton.textContent.trim(),
    mensaje: `La ficha de «${ficha.evento.nombre}» pasará a «${textoLegible(estado)}».`,
    textoConfirmar: boton.textContent.trim(),
    peligro: estado === 'cancelado',
    pedirMotivo: true,
    etiquetaMotivo: 'Nota (opcional)',
    // Cancelar es DELETE /fichas-tecnicas/:id (con la nota, si la hay).
    accion: (nota) =>
      estado === 'cancelado'
        ? fichasTecnicas.eliminar(id, nota ? { nota } : undefined).then(() => ({ mensaje: 'Ficha técnica cancelada.' }))
        : fichasTecnicas.cambiarEstado(id, nota ? { estado, nota } : { estado }),
    alTerminar: () => bloque.recargar()
  });
});
bloque.recargar();
