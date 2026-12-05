/**
 * Mis pedidos (cliente · spec 016): consulta de pedidos propios (HU-118), pre-pedido para una
 * reserva confirmada (HU-117, POST /clientes/me/pedidos), detalle (GET /clientes/me/pedidos/:id)
 * y modificación mientras está pendiente de confirmación (HU-119, PUT /clientes/me/pedidos/:id).
 * 409 sin reserva confirmada, sin existencia o alcohol a menor; 422 por campo (items[i].campo).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { misPedidos } from '../../services/pedidos.service.js';
import { misReservas } from '../../services/reservas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { abrirModal, cerrarModal } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { mostrarAviso, ocultarAviso } from '../../molecules/aviso/aviso.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar, formatear } from '../../atoms/dato/dato.js';
import { cargarCatalogo, textoItemCliente, agotado, limiteItem, claveDeItem, aLineasApi } from '../pedidos/catalogo-items.js';

await montarPanel({ permiso: 'pedidos.propios', titulo: 'Mis pedidos' });

// ------------------------------------------------------------------ listado
const conTexto = (p) => ({ ...p, itemsTexto: (p.items ?? []).map((i) => `${i.cantidad} × ${i.nombre}`).join(', ') });
const tabla = new TablaDatos(document.getElementById('tabla-mis-pedidos'), {
  cargar: async (q) => {
    const r = await misPedidos.listar(q);
    return { ...r, datos: (r.datos ?? []).map(conTexto) };
  },
  mensajeVacio: 'Aún no tiene pedidos.'
});

// ------------------------------------------------------------------ pre-pedido (crear / editar)
const dialogo = document.getElementById('dialogo-prepedido');
const form = dialogo.querySelector('form');
const aviso = form.querySelector('.molecula-aviso');
const campoReserva = form.elements.idReserva;
// El cliente no ve la existencia: los agotados salen en rojo con "No disponible" y la cantidad no puede pasar lo disponible.
const lineas = new ListaLineas(form.querySelector('[data-lineas-raiz]'), { campoId: 'clave', nombre: 'producto o servicio', textoOpcion: textoItemCliente, precioDe: (i) => i.precio, deshabilitado: agotado, limiteDe: limiteItem });
let editando = null;

// Catálogo de productos y servicios activos, y reservas confirmadas del cliente (se cargan una vez).
const preparacion = Promise.all([cargarCatalogo(), misReservas.listar({ limit: 100 }).then((r) => r.datos ?? [])]).then(([catalogo, reservas]) => {
  lineas.fijarProductos(catalogo);
  const confirmadas = reservas.filter((r) => r.estado === 'confirmada');
  llenarOpciones(campoReserva, confirmadas, { texto: (r) => `${r.codigo} · ${formatear(r.fecha, 'fecha')} · ${r.espacio?.nombre ?? ''}` });
  return confirmadas;
});

async function abrirPrePedido(pedido = null) {
  let confirmadas;
  try {
    confirmadas = await preparacion;
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
    return;
  }
  editando = pedido;
  form.reset();
  ocultarAviso(aviso);
  lineas.vaciar();
  dialogo.querySelector('[data-titulo-dialogo]').textContent = pedido ? `Editar pedido ${pedido.numero}` : 'Nuevo pre-pedido';
  // La reserva se elige al crear; al editar solo cambian los ítems y el método de pago.
  campoReserva.closest('[data-solo-crear]').hidden = Boolean(pedido);
  campoReserva.disabled = Boolean(pedido);
  if (pedido) {
    form.elements.metodoPagoPrevisto.value = pedido.metodoPagoPrevisto;
    pedido.items.forEach((item) => lineas.agregar({ clave: claveDeItem(item), cantidad: item.cantidad }));
  } else {
    lineas.agregar();
    if (confirmadas.length === 0) mostrarAviso(aviso, 'info', 'Para hacer un pre-pedido necesita una reserva confirmada. Revise «Mis reservas».');
  }
  abrirModal(dialogo);
}

conectarFormulario(form, {
  validar: () => (lineas.validar() ? null : 'Revise los ítems del pedido.'),
  enviar: (datos) => {
    const items = aLineasApi(lineas.leer());
    return editando
      ? misPedidos.actualizar(editando.id, { metodoPagoPrevisto: datos.metodoPagoPrevisto, items })
      : misPedidos.crear({ idReserva: datos.idReserva, metodoPagoPrevisto: datos.metodoPagoPrevisto, items });
  },
  mostrarExito: false,
  alExito: (respuesta) => {
    cerrarModal(dialogo);
    notificar(respuesta?.mensaje || 'Pedido guardado.');
    tabla.recargar();
  }
});
document.querySelector('[data-nuevo]').addEventListener('click', () => abrirPrePedido());

// ------------------------------------------------------------------ detalle
const dialogoDetalle = document.getElementById('dialogo-mi-pedido');

/** Trae el pedido vigente (GET /clientes/me/pedidos/:id) y se lo pasa a la acción. */
const conPedido = (accion) => async (fila, boton) => {
  boton.disabled = true;
  try {
    await accion((await misPedidos.obtener(fila.id)).datos);
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
  } finally {
    boton.disabled = false;
  }
};

tabla.alAccion({
  ver: conPedido((pedido) => {
    rellenar(dialogoDetalle, pedido);
    pintarListas(dialogoDetalle, pedido);
    abrirModal(dialogoDetalle);
  }),
  editar: conPedido((pedido) => {
    if (pedido.estado !== 'pendiente_confirmacion') {
      notificar(`El pedido ${pedido.numero} ya está ${pedido.estado.replaceAll('_', ' ')} y no se puede modificar.`, 'error');
      tabla.recargar();
      return;
    }
    return abrirPrePedido(pedido);
  })
});
tabla.recargar();
