/**
 * utils/fechas.js
 * ---------------------------------------------------------------------
 * Fechas en la zona del servidor (America/Bogota, se fija en config/env.js).
 * La hora del servidor es la fuente de verdad (constitucion, Principio IV).
 */

function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

/** Date -> "AAAA-MM-DD HH:mm:ss" (formato DATETIME de MySQL), hora local. */
function aFechaHoraMySQL(valor = new Date()) {
  const fecha = valor instanceof Date ? valor : new Date(valor);
  if (Number.isNaN(fecha.getTime())) return null;
  return (
    `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())} ` +
    `${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}:${dosDigitos(fecha.getSeconds())}`
  );
}

/** Hora actual del servidor en formato DATETIME. */
function ahoraMySQL() {
  return aFechaHoraMySQL(new Date());
}

/** Date o DATETIME -> "AAAA-MM-DDTHH:mm:ss" (ISO-8601 local) para la API. */
function aFechaHoraISO(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  const texto = aFechaHoraMySQL(valor);
  return texto === null ? null : texto.replace(' ', 'T');
}

function ahoraISO() {
  return new Date().toISOString();
}

/** DATE de MySQL (Date a medianoche local o texto) -> "AAAA-MM-DD". */
function aFechaISO(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  if (typeof valor === 'string') return valor.slice(0, 10);
  const texto = aFechaHoraMySQL(valor);
  return texto === null ? null : texto.slice(0, 10);
}

/** TIME de MySQL ("21:30:00") -> "21:30". */
function aHoraCorta(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  return String(valor).slice(0, 5);
}

/** Fecha de hoy "AAAA-MM-DD" en la zona del servidor. */
function hoyISO() {
  return aFechaISO(new Date());
}

/** "AAAA-MM-DD" + n dias. */
function sumarDias(fechaISO, dias) {
  const [a, m, d] = fechaISO.split('-').map(Number);
  return aFechaISO(new Date(a, m - 1, d + dias));
}

/** Edad cumplida a la fecha dada (por defecto hoy). */
function edadEn(fechaNacimientoISO, fechaReferenciaISO = hoyISO()) {
  const [an, mn, dn] = aFechaISO(fechaNacimientoISO).split('-').map(Number);
  const [ar, mr, dr] = fechaReferenciaISO.split('-').map(Number);
  let edad = ar - an;
  if (mr < mn || (mr === mn && dr < dn)) edad -= 1;
  return edad;
}

module.exports = { aFechaHoraMySQL, ahoraMySQL, aFechaHoraISO, ahoraISO, aFechaISO, aHoraCorta, hoyISO, sumarDias, edadEn };
