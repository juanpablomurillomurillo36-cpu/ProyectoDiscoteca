/**
 * Átomo insignia: traduce un estado de la API a variante de color y texto legible.
 * Solo alterna la clase de estado (classList) y el textContent.
 */
const VARIANTE = Object.freeze({
  ok: ['activo', 'activa', 'confirmada', 'pagada', 'pagado', 'entregado', 'enviado', 'enviada', 'completada', 'completado', 'cumplida', 'aprobada', 'recibida', 'valido', 'verde', 'si', 'vinculado', 'disponible', 'login', 'exitoso', 'entrada', 'acumulacion'],
  proceso: ['programado', 'programada', 'en_curso', 'en_proceso', 'en_preparacion', 'en_progreso', 'enviando', 'salida', 'canje'],
  aviso: ['pendiente', 'pendiente_confirmacion', 'solicitado', 'solicitada', 'pausada', 'suspendido', 'amarillo', 'parcial', 'por_vencer'],
  error: ['cancelada', 'cancelado', 'anulada', 'anulado', 'rechazada', 'rechazado', 'fallido', 'agotado', 'rojo', 'bloqueado', 'no', 'denegado', 'fallo', 'reversion'],
  dorada: ['vip', 'oro', 'diamante', 'platino'],
  neutra: ['inactivo', 'inactiva', 'omitido', 'finalizado', 'finalizada', 'cerrado', 'logout', 'sin_vinculo']
});

const TEXTO_ESPECIAL = Object.freeze({ true: 'Sí', false: 'No', verde: 'Normal', amarillo: 'Bajo', rojo: 'Crítico', pendiente_confirmacion: 'Pendiente de confirmación', en_preparacion: 'En preparación', promocion: 'Promoción', cumpleanos: 'Cumpleaños', diaria: 'Diaria', telegram: 'Telegram', correo: 'Correo', acumulacion: 'Acumulación', reversion: 'Reversión', por_valor: 'Por valor de consumo', por_producto: 'Por producto', por_servicio: 'Por servicio', por_ingreso: 'Por ingreso' });

/** "en_curso" → "En curso" */
export function textoLegible(valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  const clave = String(valor);
  if (TEXTO_ESPECIAL[clave]) return TEXTO_ESPECIAL[clave];
  const texto = clave.replaceAll('_', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function varianteDe(valor) {
  const clave = String(valor ?? '').toLowerCase();
  if (clave === 'true') return 'ok';
  if (clave === 'false') return 'neutra';
  return Object.keys(VARIANTE).find((v) => VARIANTE[v].includes(clave)) ?? 'neutra';
}

/**
 * @param {HTMLElement} elemento <span class="atomo-insignia">
 * @param {string|boolean} valor estado de la API
 * @param {string} [texto] texto a mostrar (por defecto, el estado legible)
 */
export function pintarInsignia(elemento, valor, texto) {
  const variante = varianteDe(valor);
  for (const v of Object.keys(VARIANTE)) elemento.classList.toggle(`atomo-insignia--${v}`, v === variante);
  elemento.textContent = texto ?? textoLegible(valor);
}
