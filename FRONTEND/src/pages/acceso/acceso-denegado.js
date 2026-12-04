/** Pantalla 403: se muestra cuando el rol no tiene el permiso de la página pedida. */
import { montarPanel, esRolCliente } from '../../templates/plantilla-panel/plantilla-panel.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

const usuario = await montarPanel({ titulo: 'Acceso denegado' });
const pagina = parametroUrl('pagina');
const etiqueta = document.querySelector('[data-pagina-denegada]');
etiqueta.textContent = pagina ? `(${pagina.split('/pages/').pop()})` : '';
if (esRolCliente(usuario)) document.querySelector('[data-enlace-inicio]').href = '../cliente/mi-perfil.html';
document.querySelector('[data-volver]').addEventListener('click', () => history.back());
