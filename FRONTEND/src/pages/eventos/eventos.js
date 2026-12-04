/**
 * Eventos (spec 014 · HU-89..HU-91). 422 fin ≤ inicio, aforo, imagen o fiesta privada sin cliente;
 * 409 cliente inactivo o evento no editable. En curso solo se editan aforo, descripción, ubicación y fin.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { eventos } from '../../services/eventos.service.js';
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

if (sesion.tienePermiso('clientes.ver')) {
  listarTodo(clientes.listar, { estado: 'activo' })
    .then((lista) => llenarOpciones(document.getElementById('evf-cliente'), lista, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` }))
    .catch(() => {});
}

const CAMPOS_EN_CURSO = ['capacidadMaxima', 'descripcion', 'ubicacion', 'fin'];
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
    return registro?.estado === 'en_curso' ? Object.fromEntries(CAMPOS_EN_CURSO.filter((c) => c in datos).map((c) => [c, datos[c]])) : datos;
  },
  alGuardar: () => tabla.recargar()
});

document.querySelector('[data-nuevo]').addEventListener('click', () => {
  avisoEnCurso.hidden = true;
  dialogo.nuevo();
});
tabla.alAccion({
  editar: (ev) => {
    avisoEnCurso.hidden = ev.estado !== 'en_curso';
    dialogo.editar({ ...ev, idCliente: ev.cliente?.id ?? null });
  }
});
tabla.recargar();
