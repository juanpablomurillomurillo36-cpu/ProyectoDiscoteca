/**
 * Permisos (spec 001 · HU-06, HU-08). Filtro por módulo (GET /permisos/modulos),
 * registro y activación/inactivación (solo Administrador; 409 si está asignado a un rol).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { permisos } from '../../services/roles.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';

await montarPanel({ permiso: 'permisos.ver' });

const raiz = document.getElementById('tabla-permisos');
const tabla = new TablaDatos(raiz, { cargar: (query) => permisos.listar(query), mensajeVacio: 'No se encontraron permisos.' });

permisos
  .modulos()
  .then(({ datos }) => llenarOpciones(raiz.querySelector('[name="modulo"]'), datos, { valor: 'modulo', texto: (m) => `${textoLegible(m.modulo)} (${m.total})` }))
  .catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-permiso'), {
  crear: (datos) => permisos.crear(datos),
  titulos: { crear: 'Nuevo permiso' },
  notificar,
  alGuardar: () => tabla.recargar()
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());

tabla.alAccion({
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
