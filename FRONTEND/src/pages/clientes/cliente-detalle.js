/**
 * Detalle de cliente (spec 007 · HU-43): datos, QR (generar nuevo, spec 009 HU-56),
 * últimos ingresos, historial y enlace de Telegram para el cliente (spec 018 HU-132b).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientes } from '../../services/clientes.service.js';
import { telegram } from '../../services/telegram.service.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'clientes.ver', titulo: 'Detalle de cliente' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => clientes.obtener(id),
  pintar: ({ datos }) => {
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});

main.querySelector('[data-generar-qr]').addEventListener('click', async () => {
  const ok = await confirmar({ titulo: 'Generar QR nuevo', mensaje: 'El código actual quedará inactivo y el cliente deberá usar el nuevo.', textoConfirmar: 'Generar' });
  if (!ok) return;
  try {
    const r = await clientes.generarQr(id);
    notificar(r.mensaje);
    bloque.recargar();
  } catch (error) {
    notificar(error.mensajeUsuario, 'error');
  }
});

main.querySelector('[data-enlace-telegram]').addEventListener('click', async (evento) => {
  const boton = evento.currentTarget;
  const aviso = main.querySelector('[data-enlace-cliente]');
  ponerCargando(boton, true);
  try {
    const { datos } = await telegram.enlaceCliente(id);
    rellenar(aviso, datos);
    aviso.querySelector('[data-href-enlace]').href = datos.enlace;
    aviso.hidden = false;
  } catch (error) {
    notificar(error.mensajeUsuario, 'error');
  } finally {
    ponerCargando(boton, false);
  }
});

bloque.recargar();
