/**
 * Listas de destinatarios (spec 018 · HU-131): segmentos por criterios + miembros manuales, con el conteo
 * de miembros, elegibles y con Telegram. 422 criterios inválidos; 409 nombre repetido o lista usada por campañas.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { listas } from '../../services/notificaciones.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { cargarCatalogosCriterios, describirCriterios } from './criterios-lista.js';

await montarPanel({ permiso: 'notificaciones.listas' });
const catalogos = await cargarCatalogosCriterios();
const form = document.querySelector('#dialogo-lista form');
llenarOpciones(form.elements['criterios.categoria'], catalogos.categorias);
llenarOpciones(form.elements['criterios.nivelVip'], catalogos.niveles);

const servicio = {
  ...listas,
  listar: async (query) => {
    const r = await listas.listar(query);
    return { ...r, datos: r.datos.map((l) => ({ ...l, criteriosTexto: describirCriterios(l.criterios, catalogos) })) };
  }
};

const { tabla } = conectarCatalogo({
  tabla: document.getElementById('tabla-listas'),
  dialogo: document.getElementById('dialogo-lista'),
  servicio,
  titulos: { crear: 'Nueva lista', editar: 'Editar lista' },
  nombre: (l) => `la lista «${l.nombre}»`,
  mensajeVacio: 'No hay listas de destinatarios.',
  acciones: {
    eliminar: (l) =>
      cambiarEstado({
        confirmar,
        notificar,
        titulo: 'Eliminar lista',
        mensaje: `¿Eliminar «${l.nombre}»? No se puede eliminar si alguna campaña la usa.`,
        textoConfirmar: 'Eliminar',
        peligro: true,
        accion: () => listas.eliminar(l.id),
        alTerminar: () => tabla.recargar()
      })
  }
});
