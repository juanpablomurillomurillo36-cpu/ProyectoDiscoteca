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

/** Botón hamburguesa (barra superior) que abre/cierra el menú en pantallas pequeñas. */
export function conectarMenuMovil(menu, boton) {
  boton?.addEventListener('click', () => {
    const abierto = menu.classList.toggle('esta-abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.classList.contains('esta-abierto')) {
      menu.classList.remove('esta-abierto');
      boton?.setAttribute('aria-expanded', 'false');
      boton?.focus();
    }
  });
}
