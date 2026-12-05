/**
 * Eventos (spec 014 · HU-89..HU-91). 422 fin ≤ inicio, aforo, imagen o fiesta privada sin cliente;
 * 409 cliente inactivo o evento no editable. En curso solo se editan aforo, descripción y fin.
 * 2026-12-05: sin ubicación (siempre es la discoteca). Al crear, la ficha técnica (temática, invitados,
 * observaciones y servicios) va en el mismo formulario: POST /eventos { …, fichaTecnica }.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { eventos, tematicas } from '../../services/eventos.service.js';
import { servicios } from '../../services/servicios.service.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { formatear } from '../../atoms/dato/dato.js';
import { clientes } from '../../services/clientes.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'eventos.ver' });
const tabla = new TablaDatos(document.getElementById('tabla-eventos'), { cargar: (q) => eventos.listar(q), mensajeVacio: 'No se encontraron eventos.' });
const dialogoEl = document.getElementById('dialogo-evento');
const avisoEnCurso = dialogoEl.querySelector('[data-aviso-en-curso]');
const seccionFicha = dialogoEl.querySelector('[data-ficha-evento]');
const lineas = new ListaLineas(seccionFicha.querySelector('[data-lineas-raiz]'), {
  campoId: 'idServicio',
  nombre: 'servicio',
  textoOpcion: (s) => `${s.nombre} · ${formatear(s.precio, 'moneda')}`,
  precioDe: (s) => Number(s.precio)
});
tematicas.listar({ limit: 100 }).then((r) => llenarOpciones(document.getElementById('evf-tem'), r.datos)).catch(() => {});
servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => lineas.fijarProductos(r.datos)).catch(() => {});

/** Ficha del formulario: null si no se eligió temática ni servicios; si se empezó, se exige completa. */
function fichaDe(datos) {
  const f = datos.fichaTecnica ?? {};
  const hayLineas = lineas.lineas().length > 0;
  if (!f.idTematica && !f.tematica && !hayLineas && f.cantidadInvitados == null) return null;
  const detalles = [];
  if (!f.idTematica && !f.tematica) detalles.push({ campo: 'fichaTecnica.idTematica', mensaje: 'Elija una temática o escriba una nueva.' });
  if (f.cantidadInvitados == null) detalles.push({ campo: 'fichaTecnica.cantidadInvitados', mensaje: 'Indique los invitados esperados.' });
  if (!lineas.validar()) detalles.push({ campo: 'servicios', mensaje: 'Agregue al menos un servicio válido.' });
  if (detalles.length) throw Object.assign(new Error('Complete la ficha técnica o déjela vacía.'), { detalles });
  const ficha = { cantidadInvitados: f.cantidadInvitados, observaciones: f.observaciones ?? null, servicios: lineas.leer().map(({ idServicio, cantidad }) => ({ idServicio, cantidad })) };
  // Temática escrita: se crea al guardar; si no, la elegida de la lista.
  return f.tematica ? { ...ficha, tematica: f.tematica } : { ...ficha, idTematica: f.idTematica };
}

if (sesion.tienePermiso('clientes.ver')) {
  listarTodo(clientes.listar, { estado: 'activo' })
    .then((lista) => llenarOpciones(document.getElementById('evf-cliente'), lista, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` }))
    .catch(() => {});
}

const CAMPOS_EN_CURSO = ['capacidadMaxima', 'descripcion', 'fin'];
const dialogo = dialogoFormulario(dialogoEl, {
  crear: (datos) => eventos.crear(datos),
  actualizar: (id, datos) => eventos.actualizar(id, datos),
  titulos: { crear: 'Nuevo evento', editar: 'Editar evento' },
  notificar,
  preparar: (datos, registro) => {
    if (datos.tipo === 'fiesta_privada' && !datos.idCliente && registro?.estado !== 'en_curso') {
      throw Object.assign(new Error('Una fiesta privada necesita un cliente.'), { detalles: [{ campo: 'idCliente', mensaje: 'Elija el cliente de la fiesta privada.' }] });
    }
    if (datos.fin && datos.inicio && datos.fin <= datos.inicio) {
      throw Object.assign(new Error('El fin debe ser posterior al inicio.'), { detalles: [{ campo: 'fin', mensaje: 'Debe ser posterior al inicio.' }] });
    }
    // RN-26: un evento en curso solo admite estos campos.
    if (registro?.estado === 'en_curso') return Object.fromEntries(CAMPOS_EN_CURSO.filter((c) => c in datos).map((c) => [c, datos[c]]));
    const { fichaTecnica, ...evento } = datos;
    if (registro) return evento; // la ficha de un evento existente se edita en Fichas técnicas
    const ficha = fichaDe(datos);
    return ficha ? { ...evento, fichaTecnica: ficha } : evento;
  },
  alGuardar: () => tabla.recargar()
});

document.querySelector('[data-nuevo]').addEventListener('click', async () => {
  avisoEnCurso.hidden = true;
  seccionFicha.hidden = false;
  await dialogo.nuevo();
  lineas.vaciar();
});
tabla.alAccion({
  editar: (ev) => {
    avisoEnCurso.hidden = ev.estado !== 'en_curso';
    seccionFicha.hidden = true;
    dialogo.editar({ ...ev, idCliente: ev.cliente?.id ?? null });
  }
});
tabla.recargar();
