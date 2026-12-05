/**
 * Registro en línea de clientes (spec 007 · HU-47): POST /auth/registro (pública). 422 menor de edad,
 * documento o correo inválidos, contraseña débil o sin autorización de datos; 409 documento o correo ya registrados.
 */
import { sesion } from '../../services/sesion.service.js';
import { montarAutenticacion } from '../../templates/plantilla-autenticacion/plantilla-autenticacion.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { conectarMostrarContrasena } from '../../atoms/campo/campo.js';
import { conectarUbicacion } from '../../organisms/campos-cliente/campos-cliente.js';

/** Edad cumplida a hoy (fecha AAAA-MM-DD en hora local). */
function edad(fecha) {
  const [a, m, d] = fecha.split('-').map(Number);
  const hoy = new Date();
  return hoy.getFullYear() - a - (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d) ? 1 : 0);
}

if (montarAutenticacion()) {
  const form = document.getElementById('form-registro');
  conectarUbicacion(form).catch(() => {});
  conectarMostrarContrasena(form.querySelector('[data-mostrar-contrasena]'), document.getElementById('reg-clave'), document.getElementById('reg-clave-visible'));
  conectarFormulario(form, {
    validar: (datos) => (edad(datos.fechaNacimiento) < 18 ? 'Debe ser mayor de edad para crear una cuenta.' : null),
    enviar: (datos) => sesion.registrar(datos),
    mostrarExito: false,
    alExito: () => location.replace('login.html?motivo=registrada')
  });
}
