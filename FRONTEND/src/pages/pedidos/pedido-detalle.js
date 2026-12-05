/**
 * Detalle de pedido (spec 016 · HU-112, HU-114, HU-115; spec 017 · HU-121): ítems, historial,
 * transiciones (409 existencia al entregar; 403 cancelar en preparación sin ser Administrador),
 * asociar cliente (id o QR; 409 inactivo o alcohol a menor) y cobro (venta + advertencia de consumo mínimo).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { pedidos } from '../../services/pedidos.service.js';
import { clientes } from '../../services/clientes.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'pedidos.ver', titulo: 'Detalle de pedido' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
let pedido = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  // Encabezado (GET /pedidos/:id) y líneas (GET /pedidos/:id/detalles) en paralelo.
  cargar: () =>
    Promise.all([pedidos.obtener(id), pedidos.detalles(id)]).then(([registro, lineas]) => ({ ...registro, datos: { ...registro.datos, items: lineas.datos } })),
  pintar: ({ datos }) => {
    pedido = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});
main.querySelector('[data-aviso-guardada]').hidden = parametroUrl('guardada') !== '1';

if (sesion.tienePermiso('pedidos.editar') && sesion.tienePermiso('clientes.ver')) {
  listarTodo(clientes.listar, { estado: 'activo' })
    .then((lista) => llenarOpciones(document.getElementById('pc-cliente'), lista, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` }))
    .catch(() => {});
}

main.querySelector('[data-transiciones]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-estado]');
  if (!boton || !pedido) return;
  const estado = boton.dataset.estado;
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${boton.textContent.trim()} · ${pedido.numero}`,
    mensaje: estado === 'entregado' ? 'Se descontará la existencia de los productos.' : `El pedido pasará a «${textoLegible(estado)}».`,
    textoConfirmar: boton.textContent.trim(),
    peligro: estado === 'cancelado',
    pedirMotivo: true,
    etiquetaMotivo: 'Nota (opcional)',
    accion: (nota) => pedidos.cambiarEstado(id, nota ? { estado, nota } : { estado }),
    alTerminar: () => bloque.recargar()
  });
});

conectarFormulario(document.getElementById('form-cliente'), {
  limpiarAlExito: true,
  mostrarExito: false,
  validar: (d) => (d.idCliente || d.token ? (d.idCliente && d.token ? 'Use el cliente de la lista o el código del QR, no ambos.' : null) : 'Elija un cliente o escriba el código del QR.'),
  enviar: (d) => pedidos.asociarCliente(id, d.token ? { token: d.token } : { idCliente: d.idCliente }),
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});

conectarFormulario(document.getElementById('form-cobro'), {
  mostrarExito: false,
  enviar: (d) => pedidos.cobrar(id, d),
  alExito: (r) => {
    // meta.advertencias: consumo mínimo del espacio no alcanzado (no bloquea el cobro).
    // Se muestra en el detalle de la venta, que es adonde se navega.
    const destino = new URL(`../ventas/venta-detalle.html?id=${r.datos.id}&cobrada=1`, location.href);
    const advertencias = (r.meta?.advertencias ?? []).map((a) => a.mensaje).join(' ');
    if (advertencias) destino.searchParams.set('advertencia', advertencias);
    location.assign(destino.href);
  }
});
bloque.recargar();
