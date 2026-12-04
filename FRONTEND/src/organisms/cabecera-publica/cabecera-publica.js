/** Organismo cabecera pública: muestra los enlaces que corresponden a si hay sesión. */
export function prepararCabeceraPublica(cabecera, haySesion) {
  cabecera.querySelectorAll('[data-sin-sesion]').forEach((el) => { el.hidden = haySesion; });
  cabecera.querySelectorAll('[data-con-sesion]').forEach((el) => { el.hidden = !haySesion; });
}
