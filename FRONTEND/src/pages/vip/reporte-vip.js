/** Reporte VIP (spec 008 · HU-53): GET /reportes/clientes-vip. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientesVip, nivelesVip } from '../../services/vip.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'clientes_vip.reporte' });
const form = document.getElementById('filtros-reporte');
nivelesVip.listar().then(({ datos }) => llenarOpciones(form.elements.nivel, datos)).catch(() => {});
montarReporte({ form, cargar: (f) => clientesVip.reporte({ ...f, formato: 'json' }) }).recargar();
