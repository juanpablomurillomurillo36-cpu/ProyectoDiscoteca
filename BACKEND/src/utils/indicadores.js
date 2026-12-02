/**
 * utils/indicadores.js
 * ---------------------------------------------------------------------
 * Ayudantes comunes de los indicadores de desempeno (spec 020). Cada
 * indicador vive en el service de la entidad que mide:
 *   top-clientes -> cliente.service        servicios-solicitados -> servicio.service
 *   programacion -> agendaEmpleado.service ventas-mensuales      -> venta.service
 *   top-tematicas -> tematica.service      tematicos-vs-privadas -> evento.service
 */

const fechas = require('./fechas');
const AppError = require('./AppError');
const MENSAJES = require('./mensajes');
const { ColectorErrores } = require('./validadores');

const PERIODOS = ['dia', 'semana', 'mes', 'anio'];
const ORDENES = ['asc', 'desc'];
/** Noche de una venta: igual que ingresos.noche_operacion (corte a las 12 m.). */
const NOCHE_VENTA = 'DATE(v.fecha_venta - INTERVAL 12 HOUR)';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Rango { desde, hasta } (ISO) a partir de los filtros ?periodo&fecha&desde&hasta&orden&formato. */
function rangoIndicador(filtros = {}, periodoPorDefecto = 'mes') {
  const e = new ColectorErrores();
  e.exigirValorDeLista('periodo', filtros.periodo, PERIODOS, { requerido: false });
  e.exigirFecha('fecha', filtros.fecha, { requerido: false });
  e.exigirRangoFechas(filtros.desde, filtros.hasta);
  e.exigirValorDeLista('orden', filtros.orden, ORDENES, { requerido: false });
  e.exigirFormatoJSON(filtros.formato);
  e.lanzarSiHay();
  if (filtros.desde || filtros.hasta) return { desde: filtros.desde ?? '2000-01-01', hasta: filtros.hasta ?? fechas.hoyISO(), periodo: 'rango' };
  const periodo = filtros.periodo ?? periodoPorDefecto;
  const ref = filtros.fecha ?? fechas.hoyISO();
  const [a, m] = ref.split('-').map(Number);
  if (periodo === 'dia') return { desde: ref, hasta: ref, periodo };
  if (periodo === 'semana') {
    const d = new Date(`${ref}T12:00:00`);
    const lunes = fechas.sumarDias(ref, -((d.getDay() + 6) % 7));
    return { desde: lunes, hasta: fechas.sumarDias(lunes, 6), periodo };
  }
  if (periodo === 'mes') return { desde: `${a}-${String(m).padStart(2, '0')}-01`, hasta: fechas.aFechaISO(new Date(a, m, 0)), periodo };
  return { desde: `${a}-01-01`, hasta: `${a}-12-31`, periodo };
}

/** ?orden=asc|desc -> ASC | DESC (por defecto DESC). */
function ordenSql(filtros) {
  return filtros.orden === 'asc' ? 'ASC' : 'DESC';
}

/** Asistencia = entradas de la noche del evento; ingresos = ventas pagadas de esa noche + servicios contratados. */
function columnasEvento() {
  return `(SELECT COUNT(*) FROM ingresos i WHERE i.tipo = 'entrada' AND i.noche_operacion = ev.fecha) AS asistencia,
            (SELECT COALESCE(SUM(v.total), 0) FROM ventas v WHERE v.estado = 'pagada' AND ${NOCHE_VENTA} = ev.fecha) AS ventas_noche,
            (SELECT COALESCE(SUM(es.cantidad * es.precio_unitario), 0) FROM evento_servicios es WHERE es.id_evento = ev.id_evento) AS servicios`;
}

/** Mensaje comun (caso limite: periodo sin datos -> 200 con «Sin datos para el periodo»). */
function mensajeIndicador(datos, exito) {
  if (!datos) throw AppError.noEncontrado(MENSAJES.INDICADOR.SIN_DATOS);
  return datos.sinDatos ? MENSAJES.INDICADOR.SIN_DATOS : exito;
}

module.exports = { rangoIndicador, ordenSql, columnasEvento, mensajeIndicador, NOCHE_VENTA, MESES };
