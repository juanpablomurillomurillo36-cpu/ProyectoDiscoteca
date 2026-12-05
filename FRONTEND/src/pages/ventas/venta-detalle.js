/**
 * Detalle de venta (spec 017 · HU-122..HU-124): ítems, totales, comprobante (solo pagada; imprimir y
 * enviar por correo, 409 sin correo), pagar o anular (motivo obligatorio; 403 anular pagada sin ser Administrador).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { ventas } from '../../services/ventas.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { pintarComprobante } from '../../organisms/comprobante/comprobante.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'ventas.ver', titulo: 'Detalle de venta' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const comprobante = main.querySelector('[data-comprobante]');
const cargandoComprobante = main.querySelector('[data-cargando-comprobante]');
let venta = null;

// Avisos que llegan por la URL: venta registrada, pedido cobrado y advertencia de consumo mínimo.
main.querySelector('[data-aviso-guardada]').hidden = !parametroUrl('guardada') && !parametroUrl('cobrada');
if (parametroUrl('cobrada')) main.querySelector('[data-texto-guardada]').textContent = 'Pedido cobrado: se registró la venta pagada.';
if (parametroUrl('advertencia')) {
  main.querySelector('[data-texto-advertencia]').textContent = parametroUrl('advertencia');
  main.querySelector('[data-aviso-advertencia]').hidden = false;
}

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  // Encabezado (GET /ventas/:id) y líneas (GET /ventas/:id/detalles) en paralelo.
  cargar: () =>
    Promise.all([ventas.obtener(id), ventas.detalles(id)]).then(([registro, lineas]) => ({ ...registro, datos: { ...registro.datos, items: lineas.datos } })),
  pintar: ({ datos }) => {
    venta = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
    if (datos.estado === 'pagada') cargarComprobante();
  }
});

async function cargarComprobante() {
  cargandoComprobante.hidden = false;
  comprobante.hidden = true;
  try {
    const { datos } = await ventas.comprobante(id);
    pintarComprobante(comprobante, datos);
    comprobante.hidden = false;
    cargandoComprobante.hidden = true;
  } catch (error) {
    cargandoComprobante.textContent = error.mensajeUsuario;
  }
}

main.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
main.querySelector('[data-enviar-comprobante]').addEventListener('click', async (e) => {
  const boton = e.currentTarget;
  ponerCargando(boton, true);
  try {
    const r = await ventas.enviarComprobante(id);
    notificar(`${r.mensaje} (${r.datos.enviadoA})`);
  } catch (error) {
    notificar(error.mensajeUsuario, 'error');
  } finally {
    ponerCargando(boton, false);
  }
});

main.querySelector('[data-transiciones]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-estado]');
  if (!boton || !venta) return;
  const anular = boton.dataset.estado === 'anulada';
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `${boton.textContent.trim()} ${venta.numeroComprobante}`,
    mensaje: anular ? 'La venta quedará anulada, se devolverá la existencia y se revertirán los puntos.' : 'La venta quedará pagada y se otorgarán los puntos al cliente.',
    textoConfirmar: boton.textContent.trim(),
    peligro: anular,
    pedirMotivo: anular,
    motivoObligatorio: anular,
    etiquetaMotivo: 'Motivo de la anulación',
    accion: (motivo) => ventas.cambiarEstado(id, anular ? { estado: 'anulada', motivo } : { estado: 'pagada' }),
    alTerminar: () => bloque.recargar()
  });
});
bloque.recargar();
