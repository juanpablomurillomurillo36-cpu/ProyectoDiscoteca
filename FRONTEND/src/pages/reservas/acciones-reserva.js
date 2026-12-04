/**
 * Acciones de una reserva compartidas por el listado y el detalle (spec 013 · HU-85, HU-86):
 * confirmar / cancelar (409 transición no permitida) y eliminar (409 confirmada o cumplida).
 */
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { reservas } from '../../services/reservas.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

export function accionesReserva(alTerminar) {
  const transicion = (estado, verbo, mensaje) => (r) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: `${verbo} reserva ${r.codigo}`,
      mensaje: mensaje(r),
      textoConfirmar: verbo,
      peligro: estado === 'cancelada',
      accion: () => reservas.cambiarEstado(r.id, { estado }),
      alTerminar
    });
  return {
    confirmar: transicion('confirmada', 'Confirmar', (r) => `Se enviará la confirmación a ${r.cliente.nombreCompleto}.`),
    cancelar: transicion('cancelada', 'Cancelar', (r) => `La reserva de ${r.cliente.nombreCompleto} quedará cancelada y se le avisará por correo.`),
    eliminar: (r) =>
      cambiarEstado({
        confirmar,
        notificar,
        titulo: `Eliminar reserva ${r.codigo}`,
        mensaje: 'La reserva se borrará definitivamente. Esta acción no se puede deshacer.',
        textoConfirmar: 'Eliminar',
        peligro: true,
        accion: () => reservas.eliminar(r.id),
        alTerminar
      })
  };
}
