/** Reportes de eventos (spec 014 · HU-93) y de fichas técnicas por temática (HU-98), en pestañas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { eventos, fichasTecnicas } from '../../services/eventos.service.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';

await montarPanel({ permiso: 'eventos.reporte|fichas_tecnicas.reporte' });

const reportes = {
  'pan-eventos': () => montarReporte({ form: document.getElementById('filtros-eventos'), cargar: (f) => eventos.reporte({ ...f, formato: 'json' }) }),
  'pan-fichas': () =>
    montarReporte({
      form: document.getElementById('filtros-fichas'),
      cargar: async (f) => {
        const r = await fichasTecnicas.reporte({ ...f, formato: 'json' });
        // Una fila por ficha (la API agrupa por temática).
        return { ...r, datos: { ...r.datos, filas: r.datos.porTematica.flatMap((g) => g.detalle.map((d) => ({ tematica: g.tematica, ...d }))) } };
      }
    })
};
const montados = new Set();
conectarPestanas(document.querySelector('[data-pestanas]'), (panel) => {
  if (montados.has(panel)) return;
  montados.add(panel);
  reportes[panel]().recargar();
});
