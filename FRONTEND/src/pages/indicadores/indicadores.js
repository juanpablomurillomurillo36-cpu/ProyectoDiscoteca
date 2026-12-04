/**
 * Indicadores de desempeño (spec 020 · HU-140..HU-145), uno por pestaña: ventas mes a mes, top clientes
 * VIP y generales, servicios más/menos solicitados, programación de servicios, top temáticas y
 * temáticos vs. privadas. Las barras son <progress max="100">: aquí solo se calcula su valor relativo.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { indicadores } from '../../services/indicadores.service.js';
import { empleados } from '../../services/empleados.service.js';
import { servicios } from '../../services/servicios.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

await montarPanel({ permiso: 'indicadores.ver' });

/** Agrega "relativo" (0–100) a cada elemento, respecto al mayor valor del campo. */
function conRelativo(lista, campo) {
  const mayor = Math.max(0, ...lista.map((x) => Number(x[campo]) || 0));
  return lista.map((x) => ({ ...x, relativo: mayor > 0 ? ((Number(x[campo]) || 0) / mayor) * 100 : 0 }));
}
/** Envuelve una consulta para transformar sus datos antes de pintarlos. */
const transformar = (consulta, cambio) => async (filtros) => {
  const r = await consulta({ ...filtros, formato: 'json' });
  return { ...r, datos: { ...r.datos, ...cambio(r.datos) } };
};

const REPORTES = {
  'pan-ventas': { cargar: transformar(indicadores.ventasMensuales, (d) => ({ meses: conRelativo(d.meses ?? [], 'total') })) },
  'pan-clientes': { cargar: transformar(indicadores.topClientes, () => ({})) },
  'pan-servicios': { cargar: transformar(indicadores.serviciosSolicitados, (d) => ({ masSolicitados: (d.masSolicitados ?? []).map((s) => ({ ...s, relativo: s.porcentaje })) })) },
  'pan-programacion': { cargar: transformar(indicadores.programacionServicios, () => ({})) },
  'pan-tematicas': { cargar: transformar(indicadores.topTematicas, (d) => ({ tematicas: conRelativo(d.tematicas ?? [], 'eventos') })) },
  'pan-comparativo': { cargar: transformar(indicadores.tematicosVsPrivadas, (d) => ({ tabla: (d.tabla ?? []).map((t) => ({ ...t, relativo: t.porcentajeEventos })) })) }
};

// Filtros de la programación: empleados y servicios activos.
if (sesion.tienePermiso('empleados.ver')) listarTodo(empleados.listar, { estado: 'activo' }).then((l) => llenarOpciones(document.getElementById('programacion-empleado'), l, { texto: 'nombreCompleto' })).catch(() => {});
if (sesion.tienePermiso('servicios.ver')) listarTodo(servicios.listar, { estado: 'activo' }).then((l) => llenarOpciones(document.getElementById('programacion-servicio'), l)).catch(() => {});

const montados = new Set();
conectarPestanas(document.querySelector('[data-pestanas]'), (panel) => {
  if (montados.has(panel)) return;
  montados.add(panel);
  const clave = panel.replace('pan-', '');
  montarReporte({ form: document.getElementById(`filtros-${clave}`), cargar: REPORTES[panel].cargar }).recargar();
});
