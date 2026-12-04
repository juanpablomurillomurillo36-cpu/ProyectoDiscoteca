/**
 * Molécula campo de formulario: muestra u oculta el mensaje de error que YA existe
 * dentro de .molecula-campo (.molecula-campo__error) y marca el campo con aria-invalid.
 */
import { marcarInvalido } from '../../atoms/campo/campo.js';

function errorDe(control) {
  return control.closest('.molecula-campo')?.querySelector('.molecula-campo__error') ?? null;
}

export function mostrarErrorCampo(control, mensaje) {
  marcarInvalido(control, true);
  const error = errorDe(control);
  if (error) {
    error.textContent = mensaje;
    error.hidden = false;
  }
}

export function limpiarErrorCampo(control) {
  marcarInvalido(control, false);
  const error = errorDe(control);
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
}
