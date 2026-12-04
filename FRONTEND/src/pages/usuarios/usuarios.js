/**
 * Usuarios (spec 002 · HU-10..HU-13). Lista con filtros, registro y edición en diálogo,
 * activar/inactivar uno o varios (PATCH /usuarios/estado). 409: correo/usuario duplicado
 * o único Administrador; 422: política de contraseña.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado, estadoOpuesto } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { usuarios } from '../../services/usuarios.service.js';
import { roles } from '../../services/roles.service.js';
import { sesion } from '../../services/sesion.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'usuarios.ver' });

const raiz = document.getElementById('tabla-usuarios');
const barraMasiva = raiz.querySelector('[data-masivo]');
const puedeMasivo = sesion.tienePermiso('usuarios.cambiar_estado');

const tabla = new TablaDatos(raiz, {
  cargar: (query) => usuarios.listar(query),
  mensajeVacio: 'No se encontraron usuarios.',
  alCargar: actualizarSeleccion
});

// Roles para el filtro y el formulario
roles
  .listar({ limit: 100, estado: 'activo' })
  .then(({ datos }) => {
    llenarOpciones(raiz.querySelector('[name="rol"]'), datos);
    llenarOpciones(document.getElementById('usuario-idRol'), datos);
  })
  .catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-usuario'), {
  crear: (datos) => usuarios.crear(datos),
  actualizar: (id, datos) => usuarios.actualizar(id, datos),
  titulos: { crear: 'Nuevo usuario', editar: 'Editar usuario' },
  notificar,
  alGuardar: () => tabla.recargar(),
  antesDeAbrir: (registro, form) => {
    const contrasena = form.elements.contrasena;
    contrasena.setAttribute('aria-required', String(!registro));
    form.querySelector('[data-etiqueta-contrasena]').classList.toggle('atomo-etiqueta--requerida', !registro);
  },
  preparar: (datos, registro) => {
    if (registro && !datos.contrasena) delete datos.contrasena;
    return datos;
  }
});

const formUsuario = dialogo.form;
formUsuario.addEventListener('submit', () => {
  // La contraseña es obligatoria solo al crear (la valida también la API: 422).
  const contrasena = formUsuario.elements.contrasena;
  contrasena.setCustomValidity(contrasena.getAttribute('aria-required') === 'true' && contrasena.value === '' ? 'La contraseña es obligatoria.' : '');
}, { capture: true });
formUsuario.elements.contrasena.addEventListener('input', (evento) => evento.target.setCustomValidity(''));

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());

tabla.alAccion({
  editar: (usuario) => dialogo.editar(usuario),
  estado: (usuario) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: usuario.estado === 'activo' ? 'Inactivar usuario' : 'Activar usuario',
      mensaje: usuario.estado === 'activo' ? `«${usuario.nombreUsuario}» no podrá iniciar sesión.` : `«${usuario.nombreUsuario}» podrá volver a iniciar sesión.`,
      textoConfirmar: usuario.estado === 'activo' ? 'Inactivar' : 'Activar',
      peligro: usuario.estado === 'activo',
      accion: () => usuarios.cambiarEstado(usuario.id, { estado: estadoOpuesto(usuario.estado) }),
      alTerminar: () => tabla.recargar()
    })
});

// ---------------- selección múltiple (HU-13)
function seleccionados() {
  return [...raiz.querySelectorAll('[data-seleccion]:checked')].map((c) => Number(c.value));
}
function actualizarSeleccion() {
  const total = seleccionados().length;
  barraMasiva.querySelector('[data-seleccionados]').textContent = String(total);
  if (puedeMasivo) barraMasiva.hidden = total === 0;
}
raiz.addEventListener('change', (evento) => {
  if (evento.target.matches('[data-seleccion]')) actualizarSeleccion();
});
barraMasiva.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('[data-masivo-estado]');
  if (!boton) return;
  const ids = seleccionados();
  const estado = boton.dataset.masivoEstado;
  await cambiarEstado({
    confirmar,
    notificar,
    titulo: `Cambiar ${ids.length} usuarios a ${estado}`,
    mensaje: 'Se aplicará el cambio a cada usuario seleccionado; los que no se puedan cambiar se informarán.',
    textoConfirmar: 'Aplicar',
    peligro: estado === 'inactivo',
    accion: async () => {
      const r = await usuarios.cambiarEstadoMasivo(ids, estado);
      const fallidos = (r.datos?.resultados ?? []).filter((x) => !x.ok);
      return { mensaje: `${r.datos?.exitosos ?? 0} de ${r.datos?.total ?? ids.length} usuarios actualizados.${fallidos.length ? ` No se pudo: ${fallidos.map((f) => `#${f.id} (${f.mensaje})`).join(', ')}` : ''}` };
    },
    alTerminar: () => tabla.recargar()
  });
});

tabla.recargar();
