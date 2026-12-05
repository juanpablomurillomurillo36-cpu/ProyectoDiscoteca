/**
 * Permisos (spec 001 · HU-06, HU-08; 2026-12-05 paquetes de acciones).
 * Las ACCIONES (modulo.accion) son las cosas que se pueden hacer y las revisa el backend.
 * El administrador crea PERMISOS que agrupan acciones (POST /permisos { nombre, descripcion, acciones })
 * y los edita (PUT /permisos/:id). Activar/inactivar: solo Administrador; 409 si está en uso.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { permisos } from '../../services/roles.service.js';
import { listarTodo } from '../../services/api.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { pintarSelector, marcarSelector, conectarSelector } from '../../organisms/selector-acciones/selector-acciones.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';

await montarPanel({ permiso: 'permisos.ver' });

const raiz = document.getElementById('tabla-permisos');
const tabla = new TablaDatos(raiz, { cargar: (query) => permisos.listar(query), mensajeVacio: 'No se encontraron permisos.' });

permisos
  .modulos()
  .then(({ datos }) => llenarOpciones(raiz.querySelector('[name="modulo"]'), datos, { valor: 'modulo', texto: (m) => `${textoLegible(m.modulo)} (${m.total})` }))
  .catch(() => {});

// Catálogo de acciones activas (las que puede conceder un permiso); se carga una vez.
const selector = document.querySelector('#dialogo-permiso [data-selector-acciones]');
conectarSelector(selector);
let acciones = null;
async function cargarAcciones() {
  acciones ??= listarTodo(permisos.listar, { tipo: 'accion', estado: 'activo' }).then((lista) => {
    pintarSelector(selector, lista);
    return lista;
  });
  return acciones;
}

const dialogo = dialogoFormulario(document.getElementById('dialogo-permiso'), {
  crear: (datos) => permisos.crear(datos),
  actualizar: (id, datos) => permisos.actualizar(id, datos),
  titulos: { crear: 'Nuevo permiso', editar: 'Editar permiso' },
  notificar,
  preparar: (datos) => ({ ...datos, acciones: (datos.acciones ?? []).map(Number) }),
  antesDeAbrir: async (registro) => {
    await cargarAcciones();
    marcarSelector(selector, registro?.acciones ?? []);
  },
  alGuardar: () => tabla.recargar()
});

const abrirCon = (promesa) => promesa.catch((error) => notificar(error.mensajeUsuario ?? error.message, 'error'));
document.querySelector('[data-nuevo]').addEventListener('click', () => abrirCon(dialogo.nuevo()));

tabla.alAccion({
  // El paquete vigente (con sus acciones) se trae del servidor: GET /permisos/:id.
  editar: async (fila, boton) => {
    boton.disabled = true;
    await abrirCon(permisos.obtener(fila.id).then(({ datos }) => dialogo.editar({ ...datos, acciones: (datos.acciones ?? []).map((a) => a.id) })));
    boton.disabled = false;
  },
  // Se decide con el estado vigente del servidor (GET /permisos/:id), no con la fila de la lista.
  estado: async (fila, boton) => {
    boton.disabled = true;
    const permiso = await permisos
      .obtener(fila.id)
      .then((r) => r.datos)
      .catch((error) => notificar(error.mensajeUsuario ?? error.message, 'error'))
      .finally(() => { boton.disabled = false; });
    if (!permiso) return;
    await cambiarEstado({
      confirmar,
      notificar,
      titulo: permiso.estado === 'activo' ? 'Inactivar permiso' : 'Activar permiso',
      mensaje: `¿Desea cambiar el estado de «${permiso.nombre}» a ${estadoOpuesto(permiso.estado)}? Si está asignado a algún rol no se podrá inactivar.`,
      textoConfirmar: permiso.estado === 'activo' ? 'Inactivar' : 'Activar',
      peligro: permiso.estado === 'activo',
      accion: () => permisos.cambiarEstado(permiso.id, { estado: estadoOpuesto(permiso.estado) }),
      alTerminar: () => tabla.recargar()
    });
  }
});

tabla.recargar();
