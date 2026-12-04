/**
 * Detalle de campaña (spec 018 · HU-126, HU-130): mensaje, programación, resumen por canal y
 * últimos 50 envíos. Pausar, reanudar, cancelar (409 transición) y enviar ahora (409 si no está programada).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { campanas } from '../../services/notificaciones.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'notificaciones.campanas|notificaciones.eventos', titulo: 'Detalle de campaña' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
let campana = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => campanas.obtener(id),
  pintar: ({ datos }) => {
    campana = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});
main.querySelector('[data-aviso-guardada]').hidden = parametroUrl('guardada') !== '1';

const TEXTOS = {
  pausada: 'La campaña no se enviará hasta que la reanude.',
  programada: 'La campaña volverá a enviarse en la fecha programada.',
  cancelada: 'La campaña cancelada ya no se podrá enviar ni editar.'
};

main.querySelector('[data-transiciones]').addEventListener('click', async (e) => {
  if (!campana) return;
  if (e.target.closest('[data-enviar-ahora]')) {
    cambiarEstado({
      confirmar,
      notificar,
      titulo: `Enviar ahora: ${campana.titulo}`,
      mensaje: `Se enviará a ${campana.lista?.nombre ?? 'todos los suscritos'}. Los clientes sin suscripción quedan omitidos.`,
      textoConfirmar: 'Enviar',
      accion: () => campanas.enviarAhora(id),
      alTerminar: (r) => {
        const d = r?.datos ?? {};
        notificar(d.aviso ?? `Enviada: ${d.enviadosTelegram ?? 0} por Telegram, ${d.enviadosCorreo ?? 0} por correo, ${d.fallidos ?? 0} fallidos y ${d.omitidos ?? 0} omitidos.`, d.fallidos || d.aviso ? 'info' : 'exito');
        bloque.recargar();
      }
    });
    return;
  }
  const boton = e.target.closest('button[data-estado]');
  if (!boton) return;
  const estado = boton.dataset.estado;
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${boton.textContent.trim()}: ${campana.titulo}`,
    mensaje: TEXTOS[estado],
    textoConfirmar: boton.textContent.trim(),
    peligro: estado === 'cancelada',
    accion: () => campanas.cambiarEstado(id, { estado }),
    alTerminar: () => bloque.recargar()
  });
});
bloque.recargar();
