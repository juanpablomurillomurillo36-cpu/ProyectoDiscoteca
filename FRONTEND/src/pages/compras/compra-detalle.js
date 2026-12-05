/**
 * Detalle de compra (spec 006 · HU-34, HU-36): productos, historial, adjuntos y cambio de
 * estado según estadosSiguientes (RN-10) con comentario obligatorio. 409 transición inválida.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { compras } from '../../services/compras.service.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { conectarArchivo } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'compras.ver', titulo: 'Detalle de compra' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
let compra = null;

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  // Encabezado (GET /compras/:id) y líneas (GET /compras/:id/detalles) en paralelo.
  cargar: () =>
    Promise.all([compras.obtener(id), compras.detalles(id)]).then(([registro, lineas]) => ({ ...registro, datos: { ...registro.datos, productos: lineas.datos } })),
  pintar: ({ datos }) => {
    compra = datos;
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});

main.querySelector('[data-aviso-guardada]').hidden = parametroUrl('guardada') !== '1';

main.querySelector('[data-acciones-estado]').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-estado]');
  if (!boton || !compra) return;
  const nuevo = boton.dataset.estado;
  cambiarEstado({
    confirmar,
    notificar,
    titulo: `Cambiar la compra ${compra.numero} a «${textoLegible(nuevo)}»`,
    mensaje: nuevo === 'recibida' ? 'Al recibirla se sumarán las cantidades a las existencias de cada producto.' : nuevo === 'anulada' ? 'La compra quedará anulada y no podrá continuar su flujo.' : 'Confirme el cambio de estado.',
    textoConfirmar: textoLegible(nuevo),
    peligro: nuevo === 'anulada',
    pedirMotivo: true,
    motivoObligatorio: true,
    etiquetaMotivo: 'Comentario',
    accion: (comentario) => compras.cambiarEstado(id, { estado: nuevo, comentario }),
    alTerminar: () => bloque.recargar()
  });
});

const form = document.getElementById('form-adjunto');
conectarArchivo(form.querySelector('#adj-archivo'), form.elements.nombreArchivo, form.elements.tamanoBytes);
conectarFormulario(form, {
  enviar: (d) => compras.agregarAdjunto(id, d),
  limpiarAlExito: true,
  mostrarExito: false,
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});

bloque.recargar();
