/**
 * Organismo menú lateral: oculta (hidden) los enlaces sin permiso y los grupos vacíos,
 * marca el enlace de la página actual (clase es-activo + aria-current) y abre/cierra
 * el menú en celulares.
 */
import { aplicarPermisos } from '../../atoms/dato/dato.js';

export function prepararMenu(menu, { esCliente }) {
  aplicarPermisos(menu);
  // "Mi cuenta" es la pantalla del personal; el cliente tiene "Mi perfil".
  menu.querySelectorAll('[data-solo-personal]').forEach((item) => {
    if (esCliente) item.hidden = true;
  });
  menu.querySelectorAll('.organismo-menu__grupo').forEach((grupo) => {
    grupo.hidden = ![...grupo.querySelectorAll('li')].some((li) => !li.hidden);
  });
  const actual = location.pathname;
  menu.querySelectorAll('.organismo-menu__enlace').forEach((enlace) => {
    const activo = new URL(enlace.href).pathname === actual;
    enlace.classList.toggle('es-activo', activo);
    if (activo) enlace.setAttribute('aria-current', 'page');
  });
}

/**
 * Botón hamburguesa (barra superior) que abre/cierra el menú en pantallas pequeñas.
 * Se cierra con Escape, al tocar fuera del menú o al elegir un enlace.
 */
export function conectarMenuMovil(menu, boton) {
  const cerrar = ({ devolverFoco = false } = {}) => {
    if (!menu.classList.contains('esta-abierto')) return;
    menu.classList.remove('esta-abierto');
    boton?.setAttribute('aria-expanded', 'false');
    if (devolverFoco) boton?.focus();
  };

  boton?.addEventListener('click', () => {
    const abierto = menu.classList.toggle('esta-abierto');
    boton.setAttribute('aria-expanded', String(abierto));
    if (abierto) menu.querySelector('.es-activo')?.scrollIntoView({ block: 'center' });
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrar({ devolverFoco: true });
  });
  document.addEventListener('click', (evento) => {
    const fuera = !menu.contains(evento.target) && !boton?.contains(evento.target);
    if (fuera || evento.target.closest('.organismo-menu__enlace')) cerrar();
  });
}
