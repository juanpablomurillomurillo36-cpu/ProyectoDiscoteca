/**
 * Espacios (spec 013 · HU-81). Inactivar un espacio con reservas futuras devuelve 409 con la
 * lista en error.detalles: se muestra y se pide una segunda confirmación ({ confirmar: true }).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { espacios } from '../../services/reservas.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'espacios.ver' });

const { tabla } = conectarCatalogo({
  tabla: document.getElementById('tabla-espacios'),
  dialogo: document.getElementById('dialogo-espacio'),
  servicio: espacios,
  titulos: { crear: 'Nuevo espacio', editar: 'Editar espacio' },
  nombre: (e) => `el espacio «${e.nombre}»`,
  mensajeVacio: 'No hay espacios registrados.',
  acciones: {
    estado: async (e) => {
      const nuevo = estadoOpuesto(e.estado);
      const ok = await confirmar({ titulo: nuevo === 'inactivo' ? 'Inactivar espacio' : 'Activar espacio', mensaje: `¿Desea ${nuevo === 'inactivo' ? 'inactivar' : 'activar'} «${e.nombre}»?`, textoConfirmar: nuevo === 'inactivo' ? 'Inactivar' : 'Activar', peligro: nuevo === 'inactivo' });
      if (!ok) return;
      try {
        const r = await espacios.cambiarEstado(e.id, { estado: nuevo });
        notificar(r.mensaje);
      } catch (error) {
        if (error.estado !== 409 || !error.detalles.some((d) => d.campo === 'reservas')) {
          notificar(error.mensajeUsuario, 'error');
          return;
        }
        const lista = error.detalles.map((d) => d.mensaje).join(' · ');
        const seguir = await confirmar({ titulo: 'El espacio tiene reservas futuras', mensaje: `${error.mensajeUsuario} ${lista}. Las reservas no se cancelan automáticamente. ¿Inactivar de todos modos?`, textoConfirmar: 'Inactivar igualmente', peligro: true });
        if (!seguir) return;
        try {
          const r = await espacios.cambiarEstado(e.id, { estado: nuevo, confirmar: true });
          notificar(r.mensaje);
        } catch (otro) {
          notificar(otro.mensajeUsuario, 'error');
          return;
        }
      }
      tabla.recargar();
    }
  }
});
