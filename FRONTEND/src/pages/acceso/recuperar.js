/**
 * Recuperar contraseña (spec 003 · HU-16): POST /auth/recuperar (pública). Por seguridad la respuesta
 * es la misma exista o no la cuenta; el correo trae un enlace de un solo uso a restablecer.html.
 */
import { sesion } from '../../services/sesion.service.js';
import { montarAutenticacion } from '../../templates/plantilla-autenticacion/plantilla-autenticacion.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';

if (montarAutenticacion()) {
  const form = document.getElementById('form-recuperar');
  conectarFormulario(form, {
    enviar: ({ usuario }) => sesion.recuperar(usuario),
    mostrarExito: false,
    limpiarAlExito: true,
    alExito: ({ datos }) => {
      const minutos = datos?.vigenciaMinutos;
      mostrarAviso(document.querySelector('[data-enviado]'), 'exito', `Si la cuenta existe y está activa, enviamos un enlace a su correo${minutos ? ` (vence en ${minutos} minutos)` : ''}. Revise también la carpeta de spam.`);
    }
  });
}
