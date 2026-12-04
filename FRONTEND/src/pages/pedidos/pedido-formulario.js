/**
 * Crear o editar un pedido (spec 016 · HU-111, HU-113). ?id= edita (solo pendiente o en preparación).
 * 409 sin existencia, ítem inactivo o alcohol a menor; 422 por campo (items[i].campo).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { pedidos } from '../../services/pedidos.service.js';
import { empleados } from '../../services/empleados.service.js';
import { clientes } from '../../services/clientes.service.js';
import { espacios } from '../../services/reservas.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarEstado } from '../../molecules/estado-carga/estado-carga.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { ponerTitulo } from '../../atoms/titulo/titulo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { cargarCatalogo, textoItem, claveDeItem, aLineasApi } from './catalogo-items.js';

const id = parametroUrl('id');
await montarPanel({ permiso: id ? 'pedidos.editar' : 'pedidos.crear', titulo: id ? 'Editar pedido' : 'Nuevo pedido' });

const main = document.getElementById('contenido');
const estado = estadoDe(main);
const form = document.getElementById('form-pedido');
const lineas = new ListaLineas(form.querySelector('[data-lineas-raiz]'), { campoId: 'clave', nombre: 'producto o servicio', textoOpcion: textoItem, precioDe: (i) => i.precio });
const listaSi = (permiso, carga) => (sesion.tienePermiso(permiso) ? carga().catch(() => []) : Promise.resolve([]));

try {
  mostrarEstado(estado, 'cargando');
  const [catalogo, meseros, listaClientes, listaEspacios, pedido] = await Promise.all([
    cargarCatalogo(),
    listaSi('empleados.ver', () => listarTodo(empleados.listar, { estado: 'activo' })),
    listaSi('clientes.ver', () => listarTodo(clientes.listar, { estado: 'activo' })),
    listaSi('espacios.ver', () => espacios.listar({ estado: 'activo', limit: 100 }).then((r) => r.datos)),
    id ? pedidos.obtener(id).then((r) => r.datos) : null
  ]);
  lineas.fijarProductos(catalogo);
  llenarOpciones(form.elements.idEmpleado, meseros, { texto: (e) => `${e.nombreCompleto} · ${e.categoria?.nombre ?? ''}` });
  llenarOpciones(form.elements.idCliente, listaClientes, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` });
  llenarOpciones(form.elements.idEspacio, listaEspacios);
  if (pedido) {
    if (!['pendiente_confirmacion', 'en_preparacion'].includes(pedido.estado)) throw new Error(`El pedido ${pedido.numero} está ${pedido.estado.replaceAll('_', ' ')} y ya no se puede editar.`);
    document.querySelectorAll('[data-titulo-formulario]').forEach((t) => { t.textContent = `Editar pedido ${pedido.numero}`; });
    ponerTitulo(null, `Editar pedido ${pedido.numero}`);
    // El mesero y el cliente actuales pueden no estar en las listas de activos: se agregan.
    if (pedido.mesero && !meseros.some((m) => m.id === pedido.mesero.id)) llenarOpciones(form.elements.idEmpleado, [...meseros, pedido.mesero], { texto: (e) => e.nombreCompleto });
    if (pedido.cliente && !listaClientes.some((c) => c.id === pedido.cliente.id)) llenarOpciones(form.elements.idCliente, [...listaClientes, pedido.cliente], { texto: (c) => c.nombreCompleto });
    rellenarFormulario(form, pedido);
    pedido.items.forEach((i) => lineas.agregar({ clave: claveDeItem(i), cantidad: i.cantidad }));
  } else {
    lineas.agregar();
  }
  form.hidden = false;
  mostrarEstado(estado, 'listo');
} catch (error) {
  mostrarEstado(estado, 'error', error.mensajeUsuario ?? error.message);
}

conectarFormulario(form, {
  validar: () => (lineas.validar() ? null : 'Revise los ítems del pedido.'),
  enviar: (datos) => {
    const items = aLineasApi(lineas.leer());
    return id ? pedidos.actualizar(id, { ubicacion: datos.ubicacion, idEspacio: datos.idEspacio ?? null, metodoPagoPrevisto: datos.metodoPagoPrevisto, items }) : pedidos.crear({ ...datos, items });
  },
  mostrarExito: false,
  alExito: (r) => location.assign(`pedido-detalle.html?id=${r.datos.id}&guardada=1`)
});
