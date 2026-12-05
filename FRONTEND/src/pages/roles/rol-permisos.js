/**
 * Matriz de permisos de un rol (spec 001 · HU-07, HU-09).
 * GET /roles/:id/permisos pinta los módulos (clonados del <template>) y
 * PUT /roles/:id/permisos guarda los marcados. Sin roles.asignar_permisos la matriz es de solo lectura.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { roles } from '../../services/roles.service.js';
import { sesion } from '../../services/sesion.service.js';
import { pintarFilas } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'roles.ver', titulo: 'Permisos del rol' });

const id = parametroUrl('id');
const form = document.getElementById('form-matriz');
const estado = form.querySelector('.molecula-estado');
const lista = form.querySelector(':scope > [data-lista]');
const puedeEditar = sesion.tienePermiso('roles.asignar_permisos');
let matriz = null;

function pintar(datos) {
  matriz = datos;
  rellenar(document.querySelector('.organismo-encabezado'), datos);
  pintarFilas(lista, datos.modulos, (nodo, modulo) => {
    pintarFilas(nodo.querySelector('[data-lista]'), modulo.permisos, (casilla, permiso) => {
      const entrada = casilla.querySelector('input');
      entrada.checked = permiso.asignado;
      entrada.disabled = !puedeEditar;
    });
    nodo.querySelectorAll('[data-marcar]').forEach((b) => { b.hidden = !puedeEditar; });
  });
}

async function cargar() {
  mostrarEstado(estado, 'cargando');
  lista.hidden = true;
  try {
    // Matriz de permisos (GET /roles/:id/permisos) y ficha del rol (GET /roles/:id): descripción y usuarios.
    const [{ datos }, { datos: rol }] = await Promise.all([roles.permisosDelRol(id), roles.obtener(id)]);
    pintar({ ...datos, rol });
    lista.hidden = false;
    mostrarEstado(estado, 'listo');
  } catch (error) {
    mostrarEstado(estado, 'error', error.mensajeUsuario);
  }
}

lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-marcar]');
  if (!boton) return;
  boton.closest('[data-modulo]').querySelectorAll('input[type="checkbox"]').forEach((c) => { c.checked = boton.dataset.marcar === 'todos'; });
});

document.getElementById('matriz-filtro').addEventListener('input', (evento) => {
  const texto = evento.target.value.trim().toLowerCase();
  lista.querySelectorAll('[data-modulo]').forEach((grupo) => {
    grupo.hidden = texto !== '' && !grupo.textContent.toLowerCase().includes(texto);
  });
});

form.querySelector('[data-restaurar]').addEventListener('click', () => matriz && pintar(matriz));

conectarFormulario(form, {
  validar: (datos) => ((datos.permisos ?? []).length === 0 ? 'El rol debe conservar al menos un permiso.' : null),
  enviar: (datos) => roles.asignarPermisos(id, datos.permisos ?? []),
  mostrarExito: false,
  alExito: (r) => {
    const { agregados = [], retirados = [] } = r.datos ?? {};
    notificar(`${r.mensaje} (${agregados.length ?? 0} agregados, ${retirados.length ?? 0} retirados).`);
    cargar();
  }
});

alReintentar(estado, cargar);
if (!id) mostrarEstado(estado, 'error', 'Falta el identificador del rol en la dirección (?id=).');
else cargar();
