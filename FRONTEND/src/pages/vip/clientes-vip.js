/**
 * Clientes VIP (spec 008 · HU-49..HU-52). Alta sobre un cliente existente, edición de nivel y
 * vigencia, inactivación con motivo obligatorio. 409 ya es VIP o cliente inactivo; 422 fechas.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientesVip, nivelesVip } from '../../services/vip.service.js';
import { clientes } from '../../services/clientes.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'clientes_vip.ver' });
const raiz = document.getElementById('tabla-vip');
const tabla = new TablaDatos(raiz, { cargar: (q) => clientesVip.listar(q), mensajeVacio: 'No se encontraron clientes VIP.' });

nivelesVip.listar().then(({ datos }) => {
  llenarOpciones(raiz.querySelector('[name="nivel"]'), datos);
  llenarOpciones(document.getElementById('vip-idNivel'), datos.filter((n) => n.estado === 'activo'));
}).catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-vip'), {
  crear: (d) => clientesVip.crear(d),
  actualizar: (id, d) => clientesVip.actualizar(id, d),
  titulos: { crear: 'Nuevo cliente VIP', editar: 'Editar membresía VIP' },
  notificar,
  alGuardar: () => tabla.recargar(),
  antesDeAbrir: async (registro, form) => {
    if (registro) return;
    const candidatos = await listarTodo(clientes.listar, { estado: 'activo', vip: 'false' });
    llenarOpciones(form.elements.idCliente, candidatos, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` });
    form.elements.fechaInicio.value = new Date().toLocaleDateString('en-CA');
  },
  preparar: (d) => {
    if (d.fechaFin && d.fechaInicio && d.fechaFin < d.fechaInicio) throw Object.assign(new Error('La fecha de fin no puede ser anterior al inicio.'), { detalles: [{ campo: 'fechaFin', mensaje: 'Debe ser igual o posterior a la fecha de inicio.' }] });
    return d;
  }
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo().catch((e) => notificar(e.mensajeUsuario ?? e.message, 'error')));

tabla.alAccion({
  editar: (v) => dialogo.editar(v),
  estado: (v) => {
    const inactivar = v.estado === 'activo';
    return cambiarEstado({
      confirmar,
      notificar,
      titulo: inactivar ? 'Inactivar membresía VIP' : 'Reactivar membresía VIP',
      mensaje: `${v.cliente.nombreCompleto} ${inactivar ? 'perderá' : 'recuperará'} los beneficios del nivel ${v.nivel.nombre}.`,
      textoConfirmar: inactivar ? 'Inactivar' : 'Activar',
      peligro: inactivar,
      pedirMotivo: true,
      motivoObligatorio: inactivar,
      accion: (motivo) => clientesVip.cambiarEstado(v.id, { estado: inactivar ? 'inactivo' : 'activo', motivo: motivo || undefined }),
      alTerminar: () => tabla.recargar()
    });
  }
});
tabla.recargar();
