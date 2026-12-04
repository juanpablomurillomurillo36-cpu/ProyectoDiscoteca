/**
 * Organismo campos del cliente: reglas compartidas.
 *  - esMayorDeEdad(fecha) para validar antes de enviar (la API responde 422 igual).
 *  - modoCampos(raiz, { soloBasicos, correoObligatorio }) oculta los campos opcionales
 *    (registro rápido en puerta) y marca el correo como obligatorio (registro en línea).
 *    Los ocultos se deshabilitan para que no se envíen.
 */
export function esMayorDeEdad(fecha, edad = 18) {
  if (!fecha) return false;
  const nacimiento = new Date(`${fecha}T00:00:00`);
  const limite = new Date();
  limite.setFullYear(limite.getFullYear() - edad);
  return nacimiento <= limite;
}

export function modoCampos(raiz, { soloBasicos = false, correoObligatorio = false } = {}) {
  raiz.querySelectorAll('[data-campo-opcional]').forEach((bloque) => {
    const ocultar = soloBasicos && bloque.dataset.campoOpcional !== 'telefono';
    bloque.hidden = ocultar;
    bloque.querySelectorAll('input, select').forEach((c) => { c.disabled = ocultar; });
  });
  const correo = raiz.querySelector('[name="correo"]');
  correo?.setAttribute('aria-required', String(correoObligatorio));
  raiz.querySelector('[data-etiqueta-correo]')?.classList.toggle('atomo-etiqueta--requerida', correoObligatorio);
}

/** Mensaje de validación común (edad y correo obligatorio) o null. */
export function validarCliente(datos, { correoObligatorio = false } = {}) {
  if (datos.fechaNacimiento && !esMayorDeEdad(datos.fechaNacimiento)) return 'El cliente debe ser mayor de 18 años.';
  if (correoObligatorio && !datos.correo) return 'El correo es obligatorio para crear la cuenta.';
  return null;
}
