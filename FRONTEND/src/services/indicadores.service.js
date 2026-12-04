/** services/indicadores.service.js — spec 020 Medición y desempeño. */
import { peticion } from './api.js';

const indicador = (ruta) => (query) => peticion('GET', `/indicadores/${ruta}`, { query });

export const indicadores = Object.freeze({
  ventasMensuales: indicador('ventas-mensuales'),
  topClientes: indicador('top-clientes'),
  topTematicas: indicador('top-tematicas'),
  tematicosVsPrivadas: indicador('tematicos-vs-privadas'),
  serviciosSolicitados: indicador('servicios-solicitados'),
  programacionServicios: indicador('programacion-servicios')
});
