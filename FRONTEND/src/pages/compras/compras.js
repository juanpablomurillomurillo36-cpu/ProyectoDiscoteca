/** Compras (spec 006 · HU-34): listado con filtros por proveedor, estado y rango de fechas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { compras } from '../../services/compras.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';

await montarPanel({ permiso: 'compras.ver' });
new TablaDatos(document.getElementById('tabla-compras'), {
  cargar: (query) => compras.listar(query),
  mensajeVacio: 'No se encontraron compras con esos criterios.'
}).recargar();
