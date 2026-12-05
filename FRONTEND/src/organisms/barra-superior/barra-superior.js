/**
 * Organismo barra superior: título de la sección y avatar del usuario (sus iniciales).
 * Al presionar el avatar se despliega el menú de la cuenta (nombre, rol, «Mi cuenta» y
 * «Cerrar sesión»); se cierra con Escape, al presionar fuera o al volver a presionar el avatar.
 */
import { rellenar } from '../../atoms/dato/dato.js';

const inicialesDe = (nombre = '') =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('') || 'U';

export function prepararBarra(barra, { usuario, titulo, esCliente, alCerrarSesion }) {
  rellenar(barra, usuario);
  barra.querySelector('[data-iniciales]').textContent = inicialesDe(usuario.nombreCompleto);
  const tituloBarra = barra.querySelector('[data-titulo-barra]');
  if (titulo) tituloBarra.textContent = titulo;
  // El cliente administra su cuenta desde "Mi perfil".
  const cuenta = barra.querySelector('[data-enlace-cuenta]');
  if (esCliente) {
    cuenta.href = new URL('../cliente/mi-perfil.html', cuenta.href).href;
    cuenta.lastChild.textContent = 'Mi perfil';
  }
  conectarDesplegable(barra);
  const salir = barra.querySelector('[data-cerrar-sesion]');
  salir.addEventListener('click', async () => {
    salir.disabled = true;
    await alCerrarSesion();
  });
}

function conectarDesplegable(barra) {
  const avatar = barra.querySelector('[data-abrir-menu-usuario]');
  const menu = barra.querySelector('#menu-usuario');
  const mostrar = (abierto, { foco = false } = {}) => {
    menu.hidden = !abierto;
    avatar.setAttribute('aria-expanded', String(abierto));
    if (abierto) menu.querySelector('[role="menuitem"]').focus();
    else if (foco) avatar.focus();
  };
  avatar.addEventListener('click', () => mostrar(menu.hidden));
  document.addEventListener('click', (evento) => {
    if (!menu.hidden && !menu.contains(evento.target) && !avatar.contains(evento.target)) mostrar(false);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !menu.hidden) mostrar(false, { foco: true });
  });
}
