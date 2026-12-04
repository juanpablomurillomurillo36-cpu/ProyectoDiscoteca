/**
 * Mis fiestas privadas (cliente · spec 014 HU-107..HU-109): solicitar, modificar o cancelar mientras
 * está «solicitado» (409 si ya no lo está) y ver servicios, personal asignado e historial. 422 fin ≤ inicio.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { misEventos } from '../../services/eventos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { confirmar, dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'eventos.propios', titulo: 'Mis fiestas privadas' });
const id = parametroUrl('id');
const tabla = new TablaDatos(document.getElementById('tabla-mis-eventos'), { cargar: () => misEventos.listar(), mensajeVacio: 'Aún no ha solicitado fiestas privadas.' });
const detalle = document.querySelector('[data-detalle]');
const bloque = bloqueDeDatos({
  estado: estadoDe(detalle),
  contenido: detalle.querySelector('[data-contenido]'),
  cargar: () => misEventos.obtener(id),
  pintar: ({ datos }) => {
    const vista = { ...datos, empleadosAsignados: (datos.empleadosAsignados ?? []).map((e) => ({ nombre: e.categoria ? `${e.nombre} (${e.categoria})` : e.nombre })) };
    rellenar(detalle, vista);
    pintarListas(detalle, vista);
  }
});
const recargarTodo = () => {
  tabla.recargar();
  if (id) bloque.recargar();
};

const dialogo = dialogoFormulario(document.getElementById('dialogo-fiesta'), {
  crear: (datos) => misEventos.crear(datos),
  actualizar: (idEvento, datos) => misEventos.actualizar(idEvento, datos),
  titulos: { crear: 'Solicitar fiesta privada', editar: 'Modificar solicitud' },
  notificar,
  preparar: (datos) => {
    if (datos.fin <= datos.inicio) throw Object.assign(new Error('El fin debe ser posterior al inicio.'), { detalles: [{ campo: 'fin', mensaje: 'Debe ser posterior al inicio.' }] });
    if (new Date(datos.inicio) < new Date()) throw Object.assign(new Error('La fecha ya pasó.'), { detalles: [{ campo: 'inicio', mensaje: 'Elija una fecha futura.' }] });
    return datos;
  },
  alGuardar: (r, registro) => (registro ? recargarTodo() : location.assign(`mis-eventos.html?id=${r.datos.id}`))
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());
tabla.alAccion({
  editar: (ev) => dialogo.editar(ev),
  cancelar: (ev) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: `Cancelar «${ev.nombre}»`,
      mensaje: 'La solicitud quedará cancelada y no se podrá reactivar.',
      textoConfirmar: 'Cancelar solicitud',
      peligro: true,
      accion: () => misEventos.cancelar(ev.id),
      alTerminar: recargarTodo
    })
});
tabla.recargar();
if (id) {
  detalle.querySelector('[data-sin-seleccion]').hidden = true;
  bloque.recargar();
} else {
  estadoDe(detalle).hidden = true;
}
