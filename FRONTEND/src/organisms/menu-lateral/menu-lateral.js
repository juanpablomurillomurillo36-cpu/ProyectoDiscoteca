/**
 * Organismo menú lateral: oculta (hidden) los enlaces sin permiso y los grupos vacíos,
 * pliega cada sección hasta que se pasa el mouse o se toca su título, marca el enlace
 * de la página actual (clase es-activo + aria-current) y abre/cierra el menú en celulares.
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
  menu.querySelectorAll('.organismo-menu__grupo').forEach(conectarSeccion);
  const actual = location.pathname;
  menu.querySelectorAll('.organismo-menu__enlace').forEach((enlace) => {
    const activo = new URL(enlace.href).pathname === actual;
    enlace.classList.toggle('es-activo', activo);
    if (activo) enlace.setAttribute('aria-current', 'page');
  });
}

/**
 * Sección plegable: con mouse se despliega al pasar por encima (CSS :hover) y se pliega al salir;
 * el título también la abre o cierra con clic, toque o Enter. Se cierra al salir el mouse o el foco.
 */
function conectarSeccion(grupo) {
  const boton = grupo.querySelector('.organismo-menu__seccion');
  const abrir = (abierta) => {
    grupo.classList.toggle('esta-abierto', abierta);
    boton.setAttribute('aria-expanded', String(abierta));
  };
  boton.addEventListener('click', () => abrir(!grupo.classList.contains('esta-abierto')));
  grupo.addEventListener('mouseenter', () => boton.setAttribute('aria-expanded', 'true'));
  grupo.addEventListener('mouseleave', () => abrir(false));
  grupo.addEventListener('focusout', (evento) => {
    if (!grupo.contains(evento.relatedTarget)) abrir(false);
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
