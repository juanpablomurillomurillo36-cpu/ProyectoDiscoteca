/**
 * Átomo logo: el enlace del logotipo lleva al inicio público o al panel, según haya sesión.
 * @param {HTMLAnchorElement} enlace
 * @param {string} destino URL ya resuelta (config.RUTAS)
 */
export function apuntarLogo(enlace, destino) {
  if (enlace) enlace.setAttribute('href', destino);
}
