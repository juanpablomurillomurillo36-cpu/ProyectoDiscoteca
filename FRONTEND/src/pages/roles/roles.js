/**
 * Roles (spec 001 · HU-01..HU-05). Lista con filtros, crear/editar en diálogo,
 * activar/inactivar con confirmación. Errores 409 (nombre duplicado, rol base,
 * usuarios activos) y 422 se muestran junto al campo o en la notificación.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { roles, permisos } from '../../services/roles.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { pintarSelector, marcarSelector, conectarSelector } from '../../organisms/selector-acciones/selector-acciones.js';

await montarPanel({ permiso: 'roles.ver' });

const tabla = new TablaDatos(document.getElementById('tabla-roles'), {
  cargar: (query) => roles.listar(query),
  mensajeVacio: 'No se encontró el rol.'
});

// Selector de permisos del rol nuevo: acciones del sistema y permisos creados, por módulo.
const selector = document.querySelector('#dialogo-rol [data-selector-acciones]');
selector.querySelector('[data-titulo-selector]').textContent = 'Permisos iniciales';
conectarSelector(selector);
let catalogo = null;

const dialogo = dialogoFormulario(document.getElementById('dialogo-rol'), {
  crear: (datos) => roles.crear(datos),
  actualizar: (id, datos) => roles.actualizar(id, datos),
  titulos: { crear: 'Nuevo rol', editar: 'Editar rol' },
  notificar,
  // Las casillas del selector se llaman "acciones"; la API de roles las recibe como "permisos".
  preparar: ({ acciones, ...datos }, registro) => (registro ? datos : { ...datos, permisos: (acciones ?? []).map(Number) }),
  alGuardar: () => tabla.recargar(),
  antesDeAbrir: async (registro, form) => {
    form.querySelector('[data-bloque-permisos]').hidden = Boolean(registro);
    if (registro) return;
    catalogo ??= listarTodo(permisos.listar, { estado: 'activo' }).then((lista) => pintarSelector(selector, lista));
    await catalogo;
    marcarSelector(selector, []);
  }
});

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo().catch((e) => notificar(e.mensajeUsuario ?? e.message, 'error')));

tabla.alAccion({
  editar: (rol) => dialogo.editar(rol),
  estado: (rol) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: rol.estado === 'activo' ? 'Inactivar rol' : 'Activar rol',
      mensaje: rol.estado === 'activo' ? `Los usuarios con el rol «${rol.nombre}» no podrán usar sus permisos.` : `El rol «${rol.nombre}» volverá a estar disponible.`,
      textoConfirmar: rol.estado === 'activo' ? 'Inactivar' : 'Activar',
      peligro: rol.estado === 'activo',
      accion: () => roles.cambiarEstado(rol.id, { estado: estadoOpuesto(rol.estado) }),
      alTerminar: () => tabla.recargar()
    })
});

tabla.recargar();
