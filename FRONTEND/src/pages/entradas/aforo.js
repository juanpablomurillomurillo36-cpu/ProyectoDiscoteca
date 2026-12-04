/** Configuración de aforo (spec 009 · HU-61): GET/PUT /configuracion/aforo. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { aforo } from '../../services/entradas.service.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'aforo.configurar' });
const main = document.getElementById('contenido');
const form = document.getElementById('form-aforo');
const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: form,
  cargar: () => aforo.obtener(),
  pintar: ({ datos }) => {
    rellenarFormulario(form, datos);
    rellenar(form, datos);
  }
});
conectarFormulario(form, { enviar: (d) => aforo.guardar(d), alExito: ({ datos }) => rellenar(form, datos) });
bloque.recargar();
