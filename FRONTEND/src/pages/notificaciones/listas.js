/**
 * Listas de destinatarios (spec 018 · HU-131): segmentos por criterios + miembros manuales, con el conteo
 * de miembros, elegibles y con Telegram. 422 criterios inválidos; 409 nombre repetido o lista usada por campañas.
 * Las automáticas (todos, género, ciudad, mes de cumpleaños) las crea el sistema: no se editan ni eliminan.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { listas } from '../../services/notificaciones.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { cargarCatalogosCriterios, cargarMunicipios, describirCriterios } from './criterios-lista.js';
import { conectarUbicacion, fijarUbicacion } from '../../organisms/campos-cliente/campos-cliente.js';

await montarPanel({ permiso: 'notificaciones.listas' });
const catalogos = await cargarCatalogosCriterios();
const form = document.querySelector('#dialogo-lista form');
llenarOpciones(form.elements['criterios.categoria'], catalogos.categorias);
llenarOpciones(form.elements['criterios.nivelVip'], catalogos.niveles);
const ubicacionLista = conectarUbicacion(form).catch(() => {});

const servicio = {
  ...listas,
  listar: async (query) => {
    const r = await listas.listar(query);
    await cargarMunicipios(catalogos, r.datos.map((l) => l.criterios));
    return { ...r, datos: r.datos.map((l) => ({ ...l, criteriosTexto: describirCriterios(l.criterios, catalogos, l.automatica) })) };
  }
};

const { tabla } = conectarCatalogo({
  tabla: document.getElementById('tabla-listas'),
  dialogo: document.getElementById('dialogo-lista'),
  servicio,
  titulos: { crear: 'Nueva lista', editar: 'Editar lista' },
  nombre: (l) => `la lista «${l.nombre}»`,
  mensajeVacio: 'No hay listas de destinatarios.',
  antesDeAbrir: async (registro) => {
    await ubicacionLista;
    await fijarUbicacion(form, registro?.criterios?.codigoMunicipio ?? '').catch(() => {});
  },
  // El formulario arma criterios.*; se envían solo los criterios elegidos.
  preparar: (datos) => ({ ...datos, criterios: Object.fromEntries(Object.entries(datos.criterios ?? {}).filter(([, v]) => v !== null && v !== '' && v !== false)) }),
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
