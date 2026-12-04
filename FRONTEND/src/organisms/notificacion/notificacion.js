/**
 * Organismo notificación: muestra un mensaje breve (éxito, error, info) en la
 * notificación ya maquetada y la oculta a los 5 s.
 */
let temporizador;

export function notificar(texto, tipo = 'exito') {
  const caja = document.querySelector('.organismo-notificacion');
  if (!caja) return;
  caja.classList.toggle('organismo-notificacion--error', tipo === 'error');
  caja.classList.toggle('organismo-notificacion--info', tipo === 'info');
  caja.querySelector('[data-texto]').textContent = texto;
  caja.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    caja.hidden = true;
  }, 5000);
  caja.querySelector('[data-cerrar-notificacion]').onclick = () => {
    caja.hidden = true;
  };
}
