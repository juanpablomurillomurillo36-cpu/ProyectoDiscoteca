/**
 * Organismo barra superior: rellena usuario y rol (textContent vía dato.js),
 * el título de la sección y conecta el botón "Cerrar sesión".
 */
import { rellenar } from '../../atoms/dato/dato.js';

export function prepararBarra(barra, { usuario, titulo, esCliente, alCerrarSesion }) {
  rellenar(barra, usuario);
  const tituloBarra = barra.querySelector('[data-titulo-barra]');
  if (titulo) tituloBarra.textContent = titulo;
  // El cliente administra su cuenta desde "Mi perfil".
  const cuenta = barra.querySelector('[data-enlace-cuenta]');
  if (esCliente) cuenta.href = new URL('../cliente/mi-perfil.html', cuenta.href).href;
  const salir = barra.querySelector('[data-cerrar-sesion]');
  salir.addEventListener('click', async () => {
    salir.disabled = true;
    await alCerrarSesion();
  });
}
