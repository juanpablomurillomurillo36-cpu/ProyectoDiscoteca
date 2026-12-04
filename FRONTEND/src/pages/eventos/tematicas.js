/** Temáticas (spec 014 · HU-94): listado y alta (409 nombre repetido). */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { tematicas } from '../../services/eventos.service.js';

await montarPanel({ permiso: 'fichas_tecnicas.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-tematicas'),
  dialogo: document.getElementById('dialogo-tematica'),
  servicio: tematicas,
  titulos: { crear: 'Nueva temática' },
  nombre: (t) => `la temática «${t.nombre}»`,
  mensajeVacio: 'No hay temáticas registradas.'
});
