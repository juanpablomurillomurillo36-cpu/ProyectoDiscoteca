/**
 * Nueva venta (spec 017 · HU-120). Cliente por lista o QR (token). 409 sin existencia, inactivo o
 * alcohol a menor; 422 sin ítems, descuento mayor que la línea, total 0 o QR inválido.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { ventas } from '../../services/ventas.service.js';
import { clientes } from '../../services/clientes.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarEstado } from '../../molecules/estado-carga/estado-carga.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { formatear } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { cargarCatalogo, textoItem, aLineasApi } from '../pedidos/catalogo-items.js';

await montarPanel({ permiso: 'ventas.crear', titulo: 'Nueva venta' });
const main = document.getElementById('contenido');
const estado = estadoDe(main);
const form = document.getElementById('form-venta');
const raizLineas = form.querySelector('[data-lineas-raiz]');
const totalDescuentos = raizLineas.querySelector('[data-total-descuentos]');
const totalNeto = raizLineas.querySelector('[data-total-neto]');

const lineas = new ListaLineas(raizLineas, {
  campoId: 'clave',
  nombre: 'producto o servicio',
  textoOpcion: textoItem,
  precioDe: (i) => i.precio,
  alCambiar: (subtotal) => {
    const descuentos = lineas?.leer().reduce((s, l) => s + (l.descuento ?? 0), 0) ?? 0;
    totalDescuentos.textContent = formatear(descuentos, 'moneda');
    totalNeto.textContent = formatear(Math.max(0, subtotal - descuentos), 'moneda');
  }
});

try {
  mostrarEstado(estado, 'cargando');
  const [catalogo, listaClientes] = await Promise.all([
    cargarCatalogo(),
    sesion.tienePermiso('clientes.ver') ? listarTodo(clientes.listar, { estado: 'activo' }).catch(() => []) : []
  ]);
  lineas.fijarProductos(catalogo);
  llenarOpciones(form.elements.idCliente, listaClientes, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}`, seleccionado: parametroUrl('cliente') });
  lineas.agregar();
  form.hidden = false;
  mostrarEstado(estado, 'listo');
} catch (error) {
  mostrarEstado(estado, 'error', error.mensajeUsuario ?? error.message);
}

conectarFormulario(form, {
  validar: (d) => (d.idCliente && d.token ? 'Use el cliente de la lista o el código del QR, no ambos.' : lineas.validar() ? null : 'Revise los ítems de la venta.'),
  enviar: (d) => {
    const items = aLineasApi(lineas.leer()).map((i) => (i.descuento ? i : { ...i, descuento: undefined }));
    const cliente = d.token ? { token: d.token } : d.idCliente ? { idCliente: d.idCliente } : {};
    return ventas.crear({ metodoPago: d.metodoPago, estado: d.estado, ...cliente, items });
  },
  mostrarExito: false,
  alExito: (r) => location.assign(`venta-detalle.html?id=${r.datos.id}&guardada=1`)
});
