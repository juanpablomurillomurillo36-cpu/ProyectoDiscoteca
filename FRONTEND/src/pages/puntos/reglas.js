/**
 * Reglas de puntos (spec 019 · HU-133): por valor, producto, servicio o ingreso. 409 ya hay una regla
 * activa de ese tipo (o del mismo producto/servicio); 422 datos. Al editar solo cambian valorBase, puntos y estado.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { reglasPuntos } from '../../services/puntos.service.js';
import { productos } from '../../services/productos.service.js';
import { servicios } from '../../services/servicios.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'programa_puntos.reglas' });
const dialogo = document.getElementById('dialogo-regla');
const form = dialogo.querySelector('form');
const avisoEdicion = dialogo.querySelector('[data-aviso-edicion]');
if (sesion.tienePermiso('productos.ver')) listarTodo(productos.listar, { estado: 'activo' }).then((l) => llenarOpciones(form.elements.idProducto, l)).catch(() => {});
if (sesion.tienePermiso('servicios.ver')) listarTodo(servicios.listar, { estado: 'activo' }).then((l) => llenarOpciones(form.elements.idServicio, l)).catch(() => {});

/** Muestra el campo propio del tipo; al editar, producto y servicio se ven pero no se envían. */
function segunTipo(tipo, editando = false) {
  avisoEdicion.hidden = !editando;
  form.querySelectorAll('[data-solo-tipo]').forEach((campo) => {
    const visible = campo.dataset.soloTipo === tipo;
    campo.hidden = !visible;
    campo.querySelectorAll('input, select').forEach((c) => {
      c.disabled = !visible || (editando && c.tagName === 'SELECT');
    });
  });
}
form.elements.tipo.addEventListener('change', () => segunTipo(form.elements.tipo.value));

const error = (mensaje, campo) => Object.assign(new Error(mensaje), { detalles: [{ campo, mensaje }] });
const { tabla, formulario } = conectarCatalogo({
  tabla: document.getElementById('tabla-reglas'),
  dialogo,
  servicio: reglasPuntos,
  titulos: { crear: 'Nueva regla', editar: 'Editar regla' },
  nombre: (r) => `la regla «${r.descripcion}»`,
  mensajeVacio: 'No hay reglas con esos filtros.',
  preparar: (datos, registro) => {
    const tipo = registro?.tipo ?? datos.tipo;
    if (tipo === 'por_valor' && !(datos.valorBase > 0)) throw error('Indique cada cuántos pesos se otorgan los puntos.', 'valorBase');
    if (!registro && tipo === 'por_producto' && !datos.idProducto) throw error('Elija el producto.', 'idProducto');
    if (!registro && tipo === 'por_servicio' && !datos.idServicio) throw error('Elija el servicio.', 'idServicio');
    return datos;
  },
  acciones: {
    editar: async (r) => {
      await formulario.editar({ ...r, idProducto: r.producto?.id ?? null, idServicio: r.servicio?.id ?? null });
      segunTipo(r.tipo, true);
    },
    estado: (r) => {
      const nuevo = r.estado === 'activa' ? 'inactiva' : 'activa';
      return cambiarEstado({
        confirmar,
        notificar,
        titulo: nuevo === 'activa' ? 'Activar regla' : 'Inactivar regla',
        mensaje: nuevo === 'activa' ? `Se volverán a otorgar puntos con «${r.descripcion}».` : `Dejarán de otorgarse puntos con «${r.descripcion}».`,
        textoConfirmar: nuevo === 'activa' ? 'Activar' : 'Inactivar',
        peligro: nuevo === 'inactiva',
        accion: () => reglasPuntos.actualizar(r.id, { estado: nuevo }),
        alTerminar: () => tabla.recargar()
      });
    }
  }
});
document.querySelector('[data-nuevo]').addEventListener('click', () => segunTipo(form.elements.tipo.value));
