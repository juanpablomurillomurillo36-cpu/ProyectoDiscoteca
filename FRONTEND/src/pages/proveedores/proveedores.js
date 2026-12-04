/**
 * Proveedores (spec 004 · HU-20..HU-23). Registro/edición en diálogo y cambio de estado
 * (activo, inactivo, suspendido) con nota obligatoria (RN-07). 409 documento duplicado o mismo estado.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { proveedores } from '../../services/proveedores.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'proveedores.ver' });

const tabla = new TablaDatos(document.getElementById('tabla-proveedores'), {
  cargar: (query) => proveedores.listar(query),
  mensajeVacio: 'No se encontraron proveedores.'
});

const dialogo = dialogoFormulario(document.getElementById('dialogo-proveedor'), {
  crear: (datos) => proveedores.crear(datos),
  actualizar: (id, datos) => proveedores.actualizar(id, datos),
  titulos: { crear: 'Nuevo proveedor', editar: 'Editar proveedor' },
  notificar,
  alGuardar: () => tabla.recargar()
});

const dialogoEstado = document.getElementById('dialogo-estado-proveedor');
const cambioEstado = dialogoFormulario(dialogoEstado, {
  actualizar: (id, datos) => proveedores.cambiarEstado(id, datos),
  notificar,
  alGuardar: () => tabla.recargar(),
  antesDeAbrir: (registro) => rellenar(dialogoEstado, registro)
});

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());
tabla.alAccion({
  editar: (p) => dialogo.editar(p),
  estado: (p) => cambioEstado.editar({ id: p.id, razonSocial: p.razonSocial, estado: p.estado, nota: '' })
});
tabla.recargar();
