/**
 * Átomo campo: llena un <select> con datos de la API clonando su <template><option>.
 * No arma HTML: clona el <option> ya maquetado y rellena value y textContent.
 * @param {HTMLSelectElement} select select con un <template><option></option></template> dentro
 * @param {Array<object>} lista registros de la API
 * @param {{ valor?: string|Function, texto?: string|Function, seleccionado?: any }} opciones
 */
export function llenarOpciones(select, lista, { valor = 'id', texto = 'nombre', seleccionado, deshabilitado } = {}) {
  const plantilla = select.querySelector('template');
  // Las opciones clonadas van después del <template>; las fijas (p. ej. "Seleccione…") van antes.
  while (plantilla.nextElementSibling) plantilla.nextElementSibling.remove();
  const leer = (item, campo) => (typeof campo === 'function' ? campo(item) : item[campo]);
  for (const item of lista ?? []) {
    const opcion = plantilla.content.firstElementChild.cloneNode(true);
    opcion.value = String(leer(item, valor));
    opcion.textContent = String(leer(item, texto));
    // deshabilitado(item): la opción se ve pero no se puede elegir (p. ej. producto agotado).
    opcion.disabled = Boolean(deshabilitado?.(item));
    select.append(opcion);
  }
  if (seleccionado !== undefined && seleccionado !== null) select.value = String(seleccionado);
}

/** Marca o desmarca un campo como inválido (aria-invalid). */
export function marcarInvalido(campo, invalido) {
  if (invalido) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
}

/**
 * Al elegir un archivo copia su nombre y tamaño (bytes) en campos del formulario.
 * El archivo no se sube: la API guarda la URL y estos metadatos.
 */
export function conectarArchivo(entrada, campoNombre, campoTamano) {
  entrada?.addEventListener('change', () => {
    const archivo = entrada.files?.[0];
    if (!archivo) return;
    if (campoNombre) campoNombre.value = archivo.name;
    if (campoTamano) campoTamano.value = String(archivo.size);
  });
}

/**
 * "Mostrar contraseña" sin cambiar el type del campo: el HTML trae dos campos ya maquetados,
 * el de contraseña (con name, el que se envía) y uno de texto oculto (sin name, data-ignorar).
 * La casilla alterna cuál se ve (hidden) y ambos se mantienen con el mismo value.
 */
export function conectarMostrarContrasena(casilla, contrasena, visible) {
  if (!casilla || !contrasena || !visible) return;
  contrasena.addEventListener('input', () => { visible.value = contrasena.value; });
  visible.addEventListener('input', () => {
    contrasena.value = visible.value;
    contrasena.dispatchEvent(new Event('input', { bubbles: true }));
  });
  casilla.addEventListener('change', () => {
    const mostrar = casilla.checked;
    visible.value = contrasena.value;
    visible.hidden = !mostrar;
    contrasena.hidden = mostrar;
    (mostrar ? visible : contrasena).focus();
  });
}
