/** Bitácora de accesos (spec 003 · HU-19): GET /auth/accesos con filtros y paginación. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { sesion } from '../../services/sesion.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';

await montarPanel({ permiso: 'accesos.ver' });
new TablaDatos(document.getElementById('tabla-accesos'), {
  cargar: (query) => sesion.accesos(query),
  mensajeVacio: 'No hay accesos registrados con esos filtros.'
}).recargar();
