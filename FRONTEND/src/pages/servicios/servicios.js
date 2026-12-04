/** Servicios (spec 010 · HU-62..HU-65): catálogo con búsqueda, filtros, edición y estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { servicios } from '../../services/servicios.service.js';

await montarPanel({ permiso: 'servicios.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-servicios'),
  dialogo: document.getElementById('dialogo-servicio'),
  servicio: servicios,
  titulos: { crear: 'Nuevo servicio', editar: 'Editar servicio' },
  nombre: (s) => `el servicio «${s.nombre}»`,
  mensajeVacio: 'No se encontraron servicios.'
});
