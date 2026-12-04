/** Recordatorios de eventos (spec 015 · HU-105): GET/PUT /configuracion/recordatorios-eventos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { recordatorios } from '../../services/eventos.service.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';

const TIPOS = ['reunion', 'montaje', 'plazo', 'presentacion', 'otro'];
await montarPanel({ permiso: 'recordatorios.configurar' });
const main = document.getElementById('contenido');
const form = document.getElementById('form-recordatorios');

// La API usa una lista { tipos: [{ tipo, horasAntelacion, plantilla }] }; el formulario, un grupo por tipo.
const aFormulario = (lista) => Object.fromEntries(lista.map((t) => [t.tipo, t]));
bloqueDeDatos({
  estado: estadoDe(main),
  contenido: form,
  cargar: () => recordatorios.obtener(),
  pintar: ({ datos }) => rellenarFormulario(form, aFormulario(datos))
}).recargar();

conectarFormulario(form, {
  enviar: (datos) => recordatorios.guardar({ tipos: TIPOS.map((tipo) => ({ tipo, horasAntelacion: datos[tipo]?.horasAntelacion, plantilla: datos[tipo]?.plantilla || undefined })) })
});
