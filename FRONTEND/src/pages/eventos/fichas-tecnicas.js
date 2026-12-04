/**
 * Fichas técnicas (spec 014 · HU-94..HU-96). ?evento= abre el alta con el evento elegido.
 * 409 el evento ya tiene ficha / está cerrado / servicio inactivo; 422 franja, invitados o sin servicios
 * (servicios[i].campo). La temática se elige o se escribe nueva (se crea al guardar).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { eventos, fichasTecnicas, tematicas } from '../../services/eventos.service.js';
import { servicios } from '../../services/servicios.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { formatear } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'fichas_tecnicas.ver' });
const raiz = document.getElementById('tabla-fichas');
const tabla = new TablaDatos(raiz, { cargar: (q) => fichasTecnicas.listar(q), mensajeVacio: 'No se encontraron fichas técnicas.' });
const dialogoEl = document.getElementById('dialogo-ficha');
const lineas = new ListaLineas(dialogoEl.querySelector('[data-lineas-raiz]'), {
  campoId: 'idServicio',
  nombre: 'servicio',
  textoOpcion: (s) => `${s.nombre} · ${formatear(s.precio, 'moneda')}`,
  precioDe: (s) => Number(s.precio)
});

const [listaTematicas, listaServicios, listaEventos] = await Promise.all([
  tematicas.listar({ limit: 100 }).then((r) => r.datos).catch(() => []),
  servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => r.datos).catch(() => []),
  Promise.all(['solicitado', 'programado'].map((estado) => listarTodo(eventos.listar, { estado }))).then((l) => l.flat()).catch(() => [])
]);
llenarOpciones(raiz.querySelector('[name="tematica"]'), listaTematicas);
llenarOpciones(document.getElementById('ff-tem'), listaTematicas);
llenarOpciones(document.getElementById('ff-evento'), listaEventos, { texto: (e) => `${e.codigo} · ${e.nombre} · ${formatear(e.inicio, 'fechaHora')}` });
lineas.fijarProductos(listaServicios);

const dialogo = dialogoFormulario(dialogoEl, {
  crear: (datos) => fichasTecnicas.crear(datos),
  actualizar: (id, datos) => fichasTecnicas.actualizar(id, datos),
  titulos: { crear: 'Nueva ficha técnica', editar: 'Editar ficha técnica' },
  notificar,
  antesDeAbrir: (registro) => {
    lineas.vaciar();
    (registro?.servicios ?? [{}]).forEach((s) => lineas.agregar({ idServicio: s.idServicio, cantidad: s.cantidad }));
  },
  preparar: (datos) => {
    if (!lineas.validar()) throw Object.assign(new Error('Agregue al menos un servicio válido.'), { detalles: [] });
    const cuerpo = { ...datos, servicios: lineas.leer().map(({ idServicio, cantidad }) => ({ idServicio, cantidad })) };
    // Temática nueva escrita: se envía por nombre y se ignora la elegida en la lista.
    if (cuerpo.tematica) delete cuerpo.idTematica;
    else if (!cuerpo.idTematica) throw Object.assign(new Error('Elija una temática o escriba una nueva.'), { detalles: [{ campo: 'idTematica', mensaje: 'Obligatoria.' }] });
    return cuerpo;
  },
  alGuardar: () => tabla.recargar()
});

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());
tabla.alAccion({ editar: (f) => dialogo.editar(f) });
tabla.recargar();
if (parametroUrl('evento')) dialogo.nuevo({ idEvento: parametroUrl('evento') });
