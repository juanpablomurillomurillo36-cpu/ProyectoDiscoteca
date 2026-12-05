/**
 * Detalle de evento (spec 014 · HU-90, HU-92, HU-93): datos, ficha técnica, adjuntos (422 formato
 * o > 10 MB), asistentes y transiciones (cancelar exige motivo; se notifica a los reservados).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { eventos } from '../../services/eventos.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { conectarArchivo } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'eventos.ver', titulo: 'Detalle de evento' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
let evento = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => eventos.obtener(id),
  pintar: ({ datos }) => {
    evento = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});

main.querySelector('[data-transiciones]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-estado]');
  if (!boton || !evento) return;
  const estado = boton.dataset.estado;
  const cancelar = estado === 'cancelado';
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${boton.textContent.trim()}: ${evento.nombre}`,
    mensaje: cancelar ? 'Se avisará a los clientes con reserva para este evento.' : `El evento pasará a «${textoLegible(estado)}».`,
    textoConfirmar: boton.textContent.trim(),
    peligro: cancelar,
    pedirMotivo: cancelar,
    motivoObligatorio: cancelar,
    etiquetaMotivo: 'Motivo de la cancelación',
    // Cancelar es DELETE /eventos/:id con el motivo (el backend avisa a los clientes con reserva).
    accion: (motivo) =>
      cancelar
        ? eventos.eliminar(id, { motivo }).then(() => ({ mensaje: 'Evento cancelado. Se avisó a los clientes con reserva.' }))
        : eventos.cambiarEstado(id, { estado }),
    alTerminar: (r) => {
      if (r?.datos?.notificados?.length) notificar(`${r.mensaje} Se notificó a ${r.datos.notificados.length} cliente(s).`);
      bloque.recargar();
    }
  });
});

const form = document.getElementById('form-adjunto');
conectarArchivo(form.querySelector('#adj-archivo'), form.elements.nombreArchivo, form.elements.tamanoBytes);
conectarFormulario(form, {
  enviar: (d) => eventos.agregarAdjunto(id, d),
  limpiarAlExito: true,
  mostrarExito: false,
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});
bloque.recargar();
