/**
 * Plantillas de mensaje (spec 018 · HU-129): crear, editar, duplicar, enviar una prueba a mi Telegram
 * (o correo), activar/inactivar y eliminar. 422 variable desconocida; 409 nombre repetido, plantilla en
 * uso por campañas programadas o por el cumpleaños (se sugiere inactivarla) o prueba fallida.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, cambiarEstado, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { plantillas } from '../../services/notificaciones.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'notificaciones.plantillas|notificaciones.campanas|notificaciones.cumpleanos' });
const sinConfirmar = async () => ({});
const { tabla } = conectarCatalogo({
  tabla: document.getElementById('tabla-plantillas'),
  dialogo: document.getElementById('dialogo-plantilla'),
  servicio: plantillas,
  titulos: { crear: 'Nueva plantilla', editar: 'Editar plantilla' },
  nombre: (p) => `la plantilla «${p.nombre}»`,
  mensajeVacio: 'No hay plantillas con esos filtros.',
  acciones: {
    // Las plantillas no tienen PATCH /estado: el estado se cambia con PUT.
    estado: (p) => {
      const nuevo = estadoOpuesto(p.estado);
      return cambiarEstado({
        confirmar,
        notificar,
        titulo: nuevo === 'activo' ? 'Activar plantilla' : 'Inactivar plantilla',
        mensaje: nuevo === 'activo' ? `«${p.nombre}» se podrá usar en campañas.` : `«${p.nombre}» dejará de aparecer al crear campañas.`,
        textoConfirmar: nuevo === 'activo' ? 'Activar' : 'Inactivar',
        peligro: nuevo === 'inactivo',
        accion: () => plantillas.actualizar(p.id, { estado: nuevo }),
        alTerminar: () => tabla.recargar()
      });
    },
    duplicar: (p) =>
      cambiarEstado({ confirmar: sinConfirmar, notificar, accion: () => plantillas.duplicar(p.id), alTerminar: () => tabla.recargar() }),
    prueba: (p) =>
      cambiarEstado({
        confirmar: sinConfirmar,
        notificar,
        accion: () => plantillas.probar(p.id),
        alTerminar: (r) => notificar(`Prueba de «${p.nombre}» enviada por ${r?.datos?.canal ?? "el canal disponible"}: ${r?.datos?.titulo ?? ''}`)
      }),
    eliminar: (p) =>
      cambiarEstado({
        confirmar,
        notificar,
        titulo: 'Eliminar plantilla',
        mensaje: `¿Eliminar «${p.nombre}»? Si una campaña programada o el cumpleaños la usan, inactívela en su lugar.`,
        textoConfirmar: 'Eliminar',
        peligro: true,
        accion: () => plantillas.eliminar(p.id),
        alTerminar: () => tabla.recargar()
      })
  }
});
