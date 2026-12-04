/** Ingresos (spec 009 · HU-59) e intentos denegados, en pestañas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { ingresos } from '../../services/entradas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';

await montarPanel({ permiso: 'ingresos.ver' });
const tablaIngresos = new TablaDatos(document.getElementById('tabla-ingresos'), { cargar: (q) => ingresos.listar(q), mensajeVacio: 'No hay ingresos para estos filtros.' });
const tablaIntentos = new TablaDatos(document.getElementById('tabla-intentos'), { cargar: (q) => ingresos.intentosFallidos(q), mensajeVacio: 'No hay intentos denegados registrados.' });
const cargados = new Set();
conectarPestanas(document.querySelector('[data-pestanas]'), (panel) => {
  if (cargados.has(panel)) return;
  cargados.add(panel);
  (panel === 'pan-ingresos' ? tablaIngresos : tablaIntentos).recargar();
});
