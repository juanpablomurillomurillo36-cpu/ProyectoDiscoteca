/**
 * Recompensas (spec 019 · HU-134): catálogo canjeable. 422 coherencia por tipo (producto gratis exige
 * producto; descuento exige valor); 409 nombre repetido. Activar/inactivar con PUT { estado }.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { recompensas } from '../../services/puntos.service.js';
import { productos } from '../../services/productos.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'programa_puntos.recompensas|programa_puntos.canjes' });
const dialogo = document.getElementById('dialogo-recompensa');
const form = dialogo.querySelector('form');
if (sesion.tienePermiso('productos.ver')) {
  listarTodo(productos.listar, { estado: 'activo' }).then((lista) => llenarOpciones(form.elements.idProducto, lista)).catch(() => {});
}

/** Muestra solo el campo que corresponde al tipo (y deshabilita el otro para no enviarlo). */
function segunTipo(tipo) {
  form.querySelectorAll('[data-solo-tipo]').forEach((campo) => {
    const visible = campo.dataset.soloTipo === tipo;
    campo.hidden = !visible;
    campo.querySelectorAll('input, select').forEach((c) => { c.disabled = !visible; });
  });
}
form.elements.tipo.addEventListener('change', () => segunTipo(form.elements.tipo.value));

const error = (mensaje, campo) => Object.assign(new Error(mensaje), { detalles: [{ campo, mensaje }] });
const { tabla, formulario } = conectarCatalogo({
  tabla: document.getElementById('tabla-recompensas'),
  dialogo,
  servicio: recompensas,
  titulos: { crear: 'Nueva recompensa', editar: 'Editar recompensa' },
  nombre: (r) => `la recompensa «${r.nombre}»`,
  mensajeVacio: 'No hay recompensas con esos filtros.',
  preparar: (datos) => {
    if (datos.tipo === 'producto_gratis' && !datos.idProducto) throw error('Elija el producto que se regala.', 'idProducto');
    if (datos.tipo === 'descuento' && !(datos.valorDescuento > 0)) throw error('Indique el valor del descuento.', 'valorDescuento');
    return datos;
  },
  acciones: {
    editar: async (r) => {
      await formulario.editar({ ...r, idProducto: r.producto?.id ?? null });
      segunTipo(r.tipo);
    },
    estado: (r) => {
      const nuevo = r.estado === 'activa' ? 'inactiva' : 'activa';
      return cambiarEstado({
        confirmar,
        notificar,
        titulo: nuevo === 'activa' ? 'Activar recompensa' : 'Inactivar recompensa',
        mensaje: nuevo === 'activa' ? `«${r.nombre}» volverá a estar disponible para canje.` : `«${r.nombre}» dejará de estar disponible para canje.`,
        textoConfirmar: nuevo === 'activa' ? 'Activar' : 'Inactivar',
        peligro: nuevo === 'inactiva',
        accion: () => recompensas.actualizar(r.id, { estado: nuevo }),
        alTerminar: () => tabla.recargar()
      });
    }
  }
});
document.querySelector('[data-nuevo]').addEventListener('click', () => segunTipo(form.elements.tipo.value));
