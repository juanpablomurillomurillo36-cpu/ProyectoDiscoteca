/**
 * Restablecer contraseña (spec 003 · HU-17): POST /auth/restablecer con el token del enlace.
 * 422 contraseña débil o que no coincide; 400/422 enlace vencido, usado o inválido.
 */
import { sesion } from '../../services/sesion.service.js';
import { montarAutenticacion } from '../../templates/plantilla-autenticacion/plantilla-autenticacion.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { conectarMostrarContrasena } from '../../atoms/campo/campo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

if (montarAutenticacion({ redirigirConSesion: false })) {
  const form = document.getElementById('form-restablecer');
  const token = parametroUrl('token');
  form.elements.token.value = token ?? '';
  if (!token) {
    document.querySelector('[data-sin-token]').hidden = false;
    form.querySelector('button[type="submit"]').disabled = true;
  }
  conectarMostrarContrasena(form.querySelector('[data-mostrar-contrasena]'), document.getElementById('res-clave'), document.getElementById('res-clave-visible'));
  conectarFormulario(form, {
    enviar: (datos) => sesion.restablecer(datos),
    mostrarExito: false,
    alExito: () => location.replace('login.html?motivo=restablecida')
  });
}
