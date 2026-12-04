/**
 * Campañas (spec 018 · HU-126, HU-127): listado con filtros, alta y edición.
 * 422 contenido, fecha pasada, variable desconocida, URL o evento requerido; 403 campaña de evento
 * sin permiso; 409 plantilla inactiva o de otro tipo, evento no vigente o campaña no editable.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { campanas, plantillas, listas } from '../../services/notificaciones.service.js';
import { eventos } from '../../services/eventos.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';

await montarPanel({ permiso: 'notificaciones.campanas|notificaciones.eventos' });
const tabla = new TablaDatos(document.getElementById('tabla-campanas'), { cargar: (q) => campanas.listar(q), mensajeVacio: 'No hay campañas con esos filtros.' });
const dialogoEl = document.getElementById('dialogo-campana');
const form = dialogoEl.querySelector('form');
const campoEvento = dialogoEl.querySelector('[data-campo-evento]');

// Quien solo gestiona eventos no puede elegir «Promoción» y viceversa.
const opcionEvento = form.elements.tipo.querySelector('option[value="evento"]');
const opcionPromocion = form.elements.tipo.querySelector('option[value="promocion"]');
opcionEvento.disabled = !sesion.tienePermiso('notificaciones.eventos');
opcionPromocion.disabled = !sesion.tienePermiso('notificaciones.campanas');
opcionPromocion.hidden = opcionPromocion.disabled;

listarTodo(plantillas.listar, { estado: 'activo' })
  .then((lista) => llenarOpciones(form.elements.idPlantilla, lista.filter((p) => p.tipo !== 'cumpleanos'), { texto: (p) => `${p.nombre} (${textoLegible(p.tipo)})` }))
  .catch(() => {});
listarTodo(listas.listar)
  .then((lista) => llenarOpciones(form.elements.idLista, lista, { texto: (l) => `${l.nombre} · ${l.conteo?.elegibles ?? 0} elegibles` }))
  .catch(() => {});
if (sesion.tienePermiso('eventos.ver')) {
  listarTodo(eventos.listar, { estado: 'programado' })
    .then((lista) => llenarOpciones(form.elements.idEvento, lista, { texto: (ev) => `${ev.nombre} · ${String(ev.inicio).slice(0, 10)}` }))
    .catch(() => {});
}

function mostrarCampoEvento(tipo) {
  campoEvento.hidden = tipo !== 'evento';
  form.elements.idEvento.disabled = tipo !== 'evento';
}
form.elements.tipo.addEventListener('change', () => mostrarCampoEvento(form.elements.tipo.value));

const error = (mensaje, campo) => Object.assign(new Error(mensaje), { detalles: [{ campo, mensaje }] });
const dialogo = dialogoFormulario(dialogoEl, {
  crear: (datos) => campanas.crear(datos),
  actualizar: (id, datos) => campanas.actualizar(id, datos),
  titulos: { crear: 'Nueva campaña', editar: 'Editar campaña' },
  notificar,
  preparar: (datos, registro) => {
    const tipo = registro?.tipo ?? datos.tipo;
    if (!datos.idPlantilla && !datos.titulo) throw error('Escriba el título o elija una plantilla.', 'titulo');
    if (!datos.idPlantilla && !datos.cuerpo) throw error('Escriba el mensaje o elija una plantilla.', 'cuerpo');
    if (tipo === 'evento' && !datos.idEvento) throw error('Una campaña de evento necesita el evento.', 'idEvento');
    const cambioFecha = !registro || datos.programadaPara !== String(registro.programadaPara).slice(0, 16);
    if (cambioFecha && new Date(datos.programadaPara) < new Date()) throw error('La fecha programada ya pasó.', 'programadaPara');
    return datos;
  },
  alGuardar: (respuesta, registro) => {
    if (!registro) location.assign(`campana-detalle.html?id=${respuesta.datos.id}&guardada=1`);
    else tabla.recargar();
  }
});

document.querySelector('[data-nuevo]').addEventListener('click', async () => {
  await dialogo.nuevo({ tipo: opcionPromocion.disabled ? 'evento' : 'promocion' });
  mostrarCampoEvento(form.elements.tipo.value);
});
tabla.alAccion({
  editar: async (c) => {
    await dialogo.editar({ ...c, idLista: c.lista?.id ?? null });
    mostrarCampoEvento(c.tipo);
  }
});
tabla.recargar();
