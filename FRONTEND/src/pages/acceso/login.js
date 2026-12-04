/**
 * Login (spec 003, HU-14). POST /auth/login → guarda el JWT en sessionStorage y lleva a
 * la pantalla inicial del rol (o a ?volver= si venía de una página protegida).
 * Errores: 422 campos vacíos, 401 credenciales, 403 usuario inactivo/bloqueado, 0 sin conexión.
 */
import { sesion } from '../../services/sesion.service.js';
import { montarAutenticacion } from '../../templates/plantilla-autenticacion/plantilla-autenticacion.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { conectarMostrarContrasena } from '../../atoms/campo/campo.js';

const MOTIVOS = Object.freeze({
  expirada: 'Su sesión expiró. Ingrese de nuevo para continuar.',
  sesion: 'Debe iniciar sesión para ver esa página.',
  salida: 'Cerró sesión correctamente.',
  restablecida: 'Contraseña actualizada. Ya puede ingresar con la nueva contraseña.',
  registrada: 'Cuenta creada. Ingrese con su correo y la contraseña que eligió.'
});

/** Pantalla inicial que la API sugiere para el rol (REGLAS_ACCESO.PANTALLA_POR_ROL). */
const PANTALLAS = Object.freeze({
  tablero: '../panel/inicio.html',
  ingreso: '../entradas/control-ingreso.html',
  'portal-cliente': '../cliente/mi-perfil.html'
});

/** Solo se acepta volver a una ruta del mismo sitio (evita redirecciones abiertas). */
function destinoSeguro(volver) {
  if (!volver || !volver.startsWith('/') || volver.startsWith('//')) return null;
  const url = new URL(volver, location.origin);
  return url.origin === location.origin && url.pathname.includes('/pages/') && !url.pathname.endsWith('/login.html') ? url.href : null;
}

const motivo = parametroUrl('motivo');
// Si llega con motivo (sesión vencida) no se redirige aunque quede un token viejo.
if (montarAutenticacion({ redirigirConSesion: !motivo })) {
  if (MOTIVOS[motivo]) mostrarAviso(document.querySelector('[data-aviso-motivo]'), motivo === 'expirada' || motivo === 'sesion' ? 'advertencia' : 'info', MOTIVOS[motivo]);

  const form = document.getElementById('form-login');
  conectarMostrarContrasena(form.querySelector('[data-mostrar-contrasena]'), document.getElementById('login-contrasena'), document.getElementById('login-contrasena-visible'));

  conectarFormulario(form, {
    enviar: (datos) => sesion.iniciar(datos),
    mostrarExito: false,
    alExito: ({ pantallaInicial }) => {
      const destino = destinoSeguro(parametroUrl('volver')) ?? new URL(PANTALLAS[pantallaInicial] ?? '../panel/inicio.html', location.href).href;
      location.replace(destino);
    }
  });
}
