/** Monitor de envíos (spec 018 · HU-130, FR-009): GET /campanas/metricas. Avisa si Telegram no está configurado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { campanas } from '../../services/notificaciones.service.js';

await montarPanel({ permiso: 'notificaciones.metricas' });
montarReporte({
  form: document.getElementById('filtros-reporte'),
  cargar: (f) => campanas.metricas({ ...f, formato: 'json' })
}).recargar();
