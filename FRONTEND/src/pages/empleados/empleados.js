/**
 * Empleados (spec 011 · HU-71..HU-74). Alta con usuario opcional (usuario.* → 422 por campo),
 * 409 documento/usuario duplicado, inactivación con aviso de turnos (y opción de cancelarlos).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { empleados, categoriasEmpleados } from '../../services/empleados.service.js';
import { roles } from '../../services/roles.service.js';
import { sesion } from '../../services/sesion.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar, abrirModal, cerrarModal } from '../../organisms/modal/modal.js';
import { conectarFormulario, limpiarErrores } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'empleados.ver' });

const raiz = document.getElementById('tabla-empleados');
const tabla = new TablaDatos(raiz, { cargar: (q) => empleados.listar(q), mensajeVacio: 'No se encontraron empleados.' });
if (parametroUrl('categoria')) {
  tabla.fijarFiltros({ categoria: parametroUrl('categoria') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}

categoriasEmpleados
  .listar({ limit: 100 })
  .then(({ datos }) => {
    llenarOpciones(raiz.querySelector('[name="categoria"]'), datos, { seleccionado: parametroUrl('categoria') });
    llenarOpciones(document.getElementById('em-cat'), datos.filter((c) => c.estado === 'activo'));
  })
  .catch(() => {});
if (sesion.tienePermiso('roles.ver')) {
  roles.listar({ estado: 'activo', limit: 100 }).then(({ datos }) => llenarOpciones(document.getElementById('em-rol'), datos)).catch(() => {});
}

/** El usuario es opcional, pero si se llena un dato se exigen los tres. */
function prepararEmpleado(datos) {
  const u = datos.usuario;
  if (!u) return datos;
  const faltan = ['nombreUsuario', 'contrasena', 'idRol'].filter((c) => u[c] === undefined || u[c] === null || u[c] === '');
  if (faltan.length) {
    throw Object.assign(new Error('Para crear el usuario de acceso complete nombre de usuario, contraseña y rol.'), {
      detalles: faltan.map((c) => ({ campo: `usuario.${c}`, mensaje: 'Obligatorio si se crea el usuario.' }))
    });
  }
  return datos;
}

const dialogo = dialogoFormulario(document.getElementById('dialogo-empleado'), {
  crear: (datos) => empleados.crear(datos),
  actualizar: (id, datos) => empleados.actualizar(id, datos),
  titulos: { crear: 'Nuevo empleado', editar: 'Editar empleado' },
  notificar,
  preparar: prepararEmpleado,
  alGuardar: () => tabla.recargar()
});
document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());

// Inactivación: diálogo propio con la casilla "cancelar turnos" (HU-74).
const dialogoInactivar = document.getElementById('dialogo-inactivar');
const formInactivar = dialogoInactivar.querySelector('form');
let aInactivar = null;
conectarFormulario(formInactivar, {
  mostrarExito: false,
  enviar: (datos) => empleados.cambiarEstado(aInactivar.id, { estado: 'inactivo', cancelarTurnos: datos.cancelarTurnos }),
  alExito: ({ mensaje, datos }) => {
    cerrarModal(dialogoInactivar);
    notificar(datos?.aviso ?? mensaje, datos?.aviso ? 'aviso' : 'exito');
    tabla.recargar();
  }
});

tabla.alAccion({
  editar: (e) => dialogo.editar(e),
  inactivar: (e) => {
    aInactivar = e;
    formInactivar.reset();
    limpiarErrores(formInactivar);
    rellenar(dialogoInactivar, e);
    abrirModal(dialogoInactivar);
  },
  activar: (e) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: 'Activar empleado',
      mensaje: `${e.nombreCompleto} volverá a estar disponible para programar actividades.`,
      textoConfirmar: 'Activar',
      accion: () => empleados.cambiarEstado(e.id, { estado: 'activo' }),
      alTerminar: () => tabla.recargar()
    })
});
tabla.recargar();
