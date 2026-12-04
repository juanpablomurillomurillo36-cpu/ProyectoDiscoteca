/** Detalle VIP (spec 008 · HU-50): beneficios, interacciones (ingresos, reservas, consumos) y soportes. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientesVip } from '../../services/vip.service.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { conectarArchivo } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'clientes_vip.ver', titulo: 'Detalle VIP' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => clientesVip.obtener(id),
  pintar: ({ datos }) => {
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});
const form = document.getElementById('form-adjunto');
conectarArchivo(form.querySelector('#adj-archivo'), form.elements.nombreArchivo, form.elements.tamanoBytes);
conectarFormulario(form, { enviar: (d) => clientesVip.agregarAdjunto(id, d), limpiarAlExito: true, mostrarExito: false, alExito: (r) => { notificar(r.mensaje); bloque.recargar(); } });
bloque.recargar();
