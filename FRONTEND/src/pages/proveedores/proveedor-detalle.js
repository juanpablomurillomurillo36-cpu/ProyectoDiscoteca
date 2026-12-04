/** Detalle de proveedor (spec 004 · HU-21) con documentos soporte (HU-20 FR-002) e historial. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { proveedores } from '../../services/proveedores.service.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { conectarArchivo } from '../../atoms/campo/campo.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'proveedores.ver', titulo: 'Detalle de proveedor' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => proveedores.obtener(id),
  pintar: ({ datos }) => {
    rellenar(main, datos);
    pintarListas(main, datos);
  }
});

const form = document.getElementById('form-documento');
conectarArchivo(form.querySelector('#doc-archivo'), form.elements.nombreArchivo, form.elements.tamanoBytes);
conectarFormulario(form, {
  enviar: (datos) => proveedores.agregarDocumento(id, datos),
  limpiarAlExito: true,
  mostrarExito: false,
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});

bloque.recargar();
