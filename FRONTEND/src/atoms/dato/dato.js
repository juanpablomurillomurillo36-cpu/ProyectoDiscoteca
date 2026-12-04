/**
 * Átomo dato: un valor de la API mostrado con formato (moneda, fecha, estado…).
 * ---------------------------------------------------------------------
 * rellenar(raiz, datos) recorre nodos YA MAQUETADOS y solo asigna:
 *   [data-campo="a.b"]            → textContent (con data-formato opcional)
 *   [data-campo-valor="a.b"]      → value (inputs y selects)
 *   [data-href="x.html?id={id}"]  → href      ·  [data-src="campo"] → src
 *   [data-insignia="estado"]      → clase de estado + texto (átomo insignia)
 *   [data-progreso="campo"]       → value de <progress>/<meter>
 *   [data-mostrar-si="campo"] / [data-ocultar-si="campo=valor|otro"] → hidden
 *   button[data-accion]           → value = id del registro (el manejador lo lee de boton.value)
 *   [data-etiqueta="Editar {nombre}"] → aria-label
 *   [data-permiso="modulo.accion"] → hidden si la sesión no tiene el permiso
 * Solo asigna textContent, value, src, href, hidden y aria-*; nunca usa innerHTML,
 * no crea elementos ni escribe atributos data-*.
 */
import { pintarInsignia, textoLegible } from '../insignia/insignia.js';

const MONEDA = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const NUMERO = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const FECHA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const FECHA_HORA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const HORA = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
const VACIO = '—';

/** "2026-12-09" se interpreta en hora local (no UTC); "2026-12-09T22:00" ya es local. */
export function aFecha(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor !== 'string' || valor === '') return null;
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  const fecha = soloFecha ? new Date(Number(soloFecha[1]), Number(soloFecha[2]) - 1, Number(soloFecha[3])) : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** Lee "cliente.nombreCompleto" de un objeto. */
export function leerRuta(objeto, ruta) {
  if (!ruta || ruta === '.') return objeto;
  return String(ruta)
    .split('.')
    .reduce((actual, parte) => (actual === null || actual === undefined ? undefined : actual[parte]), objeto);
}

const FORMATOS = Object.freeze({
  texto: (v) => String(v),
  moneda: (v) => MONEDA.format(Number(v)),
  numero: (v) => NUMERO.format(Number(v)),
  porcentaje: (v) => `${NUMERO.format(Number(v))} %`,
  fecha: (v) => (aFecha(v) ? FECHA.format(aFecha(v)) : String(v)),
  fechaHora: (v) => (aFecha(v) ? FECHA_HORA.format(aFecha(v)) : String(v)),
  hora: (v) => (/^\d{2}:\d{2}/.test(v) ? HORA.format(new Date(`2000-01-01T${v.slice(0, 5)}`)) : aFecha(v) ? HORA.format(aFecha(v)) : String(v)),
  booleano: (v) => (v === true || v === 1 || v === 'true' ? 'Sí' : 'No'),
  legible: (v) => textoLegible(v),
  lista: (v) => (Array.isArray(v) ? v.map((x) => (typeof x === 'object' ? x.nombre ?? x.servicio ?? x.producto ?? x.comando ?? (x.motivo ? `${x.motivo} (${x.cantidad ?? 1})` : JSON.stringify(x)) : x)).join(', ') || VACIO : String(v)),
  conteo: (v) => (Array.isArray(v) ? String(v.length) : String(v ?? 0)),
  pares: (v) => (v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${textoLegible(k)}: ${x}`).join(' · ') || VACIO : String(v)),
  bytes: (v) => (Number(v) >= 1048576 ? `${NUMERO.format(Number(v) / 1048576)} MB` : `${NUMERO.format(Number(v) / 1024)} KB`),
  puntos: (v) => `${NUMERO.format(Number(v))} pts`,
  signo: (v) => (Number(v) > 0 ? `+${NUMERO.format(Number(v))}` : NUMERO.format(Number(v)))
});

/** Formatea un valor; null, undefined y '' se muestran como "—". */
export function formatear(valor, formato = 'texto') {
  if (valor === null || valor === undefined || valor === '') return formato === 'booleano' ? 'No' : formato === 'conteo' ? '0' : VACIO;
  return (FORMATOS[formato] ?? FORMATOS.texto)(valor);
}

/** Sustituye {ruta} en una plantilla de texto con valores del registro. */
export function interpolar(plantilla, datos) {
  // "{url}" completo: el valor ya es una dirección y se usa tal cual (sin codificar).
  const directo = /^\{([\w.]+)\}$/.exec(plantilla);
  if (directo) {
    const url = String(leerRuta(datos, directo[1]) ?? '');
    return /^https?:\/\//i.test(url) ? url : '#';
  }
  return plantilla.replace(/\{([\w.]+)\}/g, (_, ruta) => encodeURIComponent(leerRuta(datos, ruta) ?? ''));
}

/** "estado=pendiente|confirmada", "!esVip", "campo" o "lista=valor" (la lista lo incluye) → booleano. */
function cumple(condicion, datos) {
  const negar = condicion.startsWith('!');
  const expresion = negar ? condicion.slice(1) : condicion;
  const [ruta, esperado] = expresion.split('=');
  const valor = leerRuta(datos, ruta);
  let resultado;
  if (esperado === undefined) resultado = Array.isArray(valor) ? valor.length > 0 : Boolean(valor);
  else if (Array.isArray(valor)) resultado = esperado.split('|').some((e) => valor.map(String).includes(e));
  else resultado = esperado.split('|').includes(String(valor));
  return negar ? !resultado : resultado;
}

// ------------------------------------------------------------------ permisos
let verificador = () => true;

/** La plantilla del panel registra cómo saber si la sesión tiene un permiso. */
export function definirVerificadorPermisos(funcion) {
  verificador = funcion;
}

/** data-permiso="a.b" o "a.b|c.d" (cualquiera de ellos). */
export function aplicarPermisos(raiz = document) {
  const nodos = raiz.matches?.('[data-permiso]') ? [raiz, ...raiz.querySelectorAll('[data-permiso]')] : raiz.querySelectorAll('[data-permiso]');
  nodos.forEach((nodo) => {
    if (!nodo.dataset.permiso.split('|').some((p) => verificador(p))) nodo.hidden = true;
  });
}

// ------------------------------------------------------------------ rellenar
/** Nodos de "raiz" que cumplen el selector, sin entrar en listas anidadas ([data-lista]). */
function nodosPropios(raiz, selector) {
  const todos = [...(raiz.matches?.(selector) ? [raiz] : []), ...raiz.querySelectorAll(selector)];
  return todos.filter((nodo) => {
    const lista = nodo.closest('[data-lista]');
    return !lista || lista === raiz || !raiz.contains(lista) || lista.contains(raiz);
  });
}

/**
 * Rellena los nodos ya maquetados de "raiz" con los valores de "datos".
 * @param {HTMLElement|DocumentFragment} raiz
 * @param {object} datos
 */
export function rellenar(raiz, datos) {
  if (!raiz || !datos) return;
  nodosPropios(raiz, '[data-campo]').forEach((n) => {
    n.textContent = formatear(leerRuta(datos, n.dataset.campo), n.dataset.formato);
  });
  nodosPropios(raiz, '[data-campo-valor]').forEach((n) => {
    const valor = leerRuta(datos, n.dataset.campoValor);
    n.value = valor === null || valor === undefined ? '' : String(valor);
  });
  nodosPropios(raiz, '[data-href]').forEach((n) => n.setAttribute('href', interpolar(n.dataset.href, datos)));
  nodosPropios(raiz, '[data-src]').forEach((n) => {
    const valor = leerRuta(datos, n.dataset.src);
    // Si la imagen no carga (URL caída), se oculta y queda visible el respaldo del HTML.
    if (valor) {
      n.addEventListener('error', () => { n.hidden = true; }, { once: true });
      n.setAttribute('src', valor);
    }
    n.hidden = !valor;
  });
  nodosPropios(raiz, '[data-insignia]').forEach((n) => pintarInsignia(n, leerRuta(datos, n.dataset.insignia), n.dataset.insigniaTexto ? formatear(leerRuta(datos, n.dataset.insigniaTexto), 'legible') : undefined));
  nodosPropios(raiz, '[data-progreso]').forEach((n) => {
    n.value = Number(leerRuta(datos, n.dataset.progreso)) || 0;
  });
  nodosPropios(raiz, '[data-mostrar-si]').forEach((n) => {
    n.hidden = !cumple(n.dataset.mostrarSi, datos);
  });
  nodosPropios(raiz, '[data-ocultar-si]').forEach((n) => {
    n.hidden = cumple(n.dataset.ocultarSi, datos);
  });
  nodosPropios(raiz, '[data-etiqueta]').forEach((n) => n.setAttribute('aria-label', n.dataset.etiqueta.replace(/\{([\w.]+)\}/g, (_, r) => formatear(leerRuta(datos, r)))));
  nodosPropios(raiz, 'button[data-accion]').forEach((n) => {
    const id = leerRuta(datos, n.dataset.idCampo ?? 'id');
    if (id !== undefined && id !== null) n.value = String(id);
  });
  aplicarPermisos(raiz);
}
