/** Detalle de usuario (spec 002 · HU-11) con su historial de cambios (GET /usuarios/:id/historial). */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { usuarios } from '../../services/usuarios.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'usuarios.ver', titulo: 'Detalle de usuario' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');

const historial = new TablaDatos(document.getElementById('tabla-historial'), {
  cargar: () => usuarios.historial(id),
  paginar: false,
  mensajeVacio: 'El usuario no tiene cambios registrados.'
});

bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => usuarios.obtener(id),
  pintar: ({ datos }) => {
    rellenar(main, datos);
    historial.recargar();
  }
}).recargar();
