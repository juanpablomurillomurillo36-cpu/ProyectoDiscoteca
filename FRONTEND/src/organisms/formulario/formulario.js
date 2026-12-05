/**
 * Organismo formulario.
 * ---------------------------------------------------------------------
 *  leerFormulario(form)        → objeto listo para la API (tipos y anidados "a.b").
 *  rellenarFormulario(form, d) → pone value/checked desde un registro.
 *  validarFormulario(form)     → validación nativa con mensajes en español junto al campo.
 *  mostrarErroresApi(form, e)  → mapea error.detalles [{campo, mensaje}] (422/409) a cada campo.
 *  conectarFormulario(form, …) → submit completo: validar, botón cargando, enviar, avisos.
 * Atributos que entiende: data-tipo="numero|entero|booleano|lista|lineas|csv",
 * data-vacio="null" (enviar null si está vacío), data-igual-a="nombreDeOtroCampo",
 * data-mensaje-patron="texto", data-origen="ruta.en.registro".
 */
import { leerRuta } from '../../atoms/dato/dato.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { mostrarErrorCampo, limpiarErrorCampo } from '../../molecules/campo-formulario/campo-formulario.js';
import { mostrarAviso, ocultarAviso } from '../../molecules/aviso/aviso.js';

function asignar(objeto, ruta, valor) {
  const partes = ruta.split('.');
  let actual = objeto;
  partes.slice(0, -1).forEach((parte) => {
    actual[parte] ??= {};
    actual = actual[parte];
  });
  actual[partes.at(-1)] = valor;
}

function convertir(control, texto) {
  const tipo = control.dataset.tipo;
  if (tipo === 'entero') return Number.parseInt(texto, 10);
  if (tipo === 'numero' || control.type === 'number' || control.type === 'range') return Number(texto);
  if (tipo === 'booleano') return texto === 'true';
  if (tipo === 'lineas') return texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (tipo === 'csv') return texto.split(',').map((l) => l.trim()).filter(Boolean);
  return control.type === 'password' ? texto : texto.trim();
}

/** Lee los controles con name del formulario (ignora los que estén dentro de [data-ignorar]). */
export function leerFormulario(form) {
  const datos = {};
  for (const control of form.elements) {
    if (!control.name || control.disabled || ['submit', 'button', 'reset', 'fieldset'].includes(control.type)) continue;
    if (control.closest('[data-ignorar]')) continue;
    if (control.type === 'checkbox' && control.dataset.tipo === 'lista') {
      const actual = leerRuta(datos, control.name) ?? [];
      if (control.checked) actual.push(control.dataset.texto === 'si' ? control.value : Number(control.value));
      asignar(datos, control.name, actual);
      continue;
    }
    if (control.type === 'checkbox') {
      asignar(datos, control.name, control.checked);
      continue;
    }
    if (control.type === 'radio') {
      if (control.checked) asignar(datos, control.name, convertir(control, control.value));
      continue;
    }
    if (control.multiple) {
      asignar(datos, control.name, [...control.selectedOptions].map((o) => convertir(control, o.value)));
      continue;
    }
    if (control.value === '') {
      if (control.dataset.vacio === 'null') asignar(datos, control.name, null);
      continue;
    }
    asignar(datos, control.name, convertir(control, control.value));
  }
  return datos;
}

/** Pone en el formulario los valores de un registro de la API. */
export function rellenarFormulario(form, registro) {
  for (const control of form.elements) {
    if (!control.name || control.type === 'submit') continue;
    const valor = leerRuta(registro, control.dataset.origen ?? control.name);
    if (valor === undefined) continue;
    if (control.type === 'checkbox' && control.dataset.tipo === 'lista') control.checked = Array.isArray(valor) && valor.map(String).includes(control.value);
    else if (control.type === 'checkbox') control.checked = Boolean(valor);
    else if (control.type === 'radio') control.checked = String(valor) === control.value;
    else if (valor === null) control.value = '';
    else if (control.type === 'date') control.value = String(valor).slice(0, 10);
    else if (control.type === 'datetime-local') control.value = String(valor).slice(0, 16);
    else if (control.type === 'time') control.value = String(valor).slice(0, 5);
    else if (Array.isArray(valor) && control.tagName === 'TEXTAREA') control.value = valor.join('\n');
    else if (typeof valor === 'object') control.value = String(valor.id ?? '');
    else control.value = String(valor);
  }
}

/** Mensaje en español según la validez nativa del control. */
function mensajeValidacion(control) {
  const v = control.validity;
  if (v.valueMissing) return control.type === 'checkbox' ? 'Debe marcar esta casilla para continuar.' : 'Este campo es obligatorio.';
  if (v.typeMismatch && control.type === 'email') return 'Escriba un correo válido, por ejemplo nombre@dominio.com.';
  if (v.typeMismatch && control.type === 'url') return 'Escriba una dirección web válida que empiece por https://';
  if (v.patternMismatch) return control.dataset.mensajePatron ?? 'El formato no es válido.';
  if (v.tooShort) return `Escriba al menos ${control.minLength} caracteres.`;
  if (v.tooLong) return `Escriba máximo ${control.maxLength} caracteres.`;
  if (v.rangeUnderflow) return `El valor mínimo es ${control.min}.`;
  if (v.rangeOverflow) return `El valor máximo es ${control.max}.`;
  if (v.stepMismatch) return 'Use un valor entero o con los decimales permitidos.';
  if (v.badInput) return 'Escriba un valor válido.';
  if (v.customError) return control.validationMessage;
  return 'Revise este campo.';
}

function validarControl(form, control) {
  if (control.dataset.igualA) {
    const otro = form.elements[control.dataset.igualA];
    control.setCustomValidity(otro && control.value !== otro.value ? 'Las contraseñas no coinciden.' : '');
  }
  if (control.checkValidity()) {
    limpiarErrorCampo(control);
    return true;
  }
  mostrarErrorCampo(control, mensajeValidacion(control));
  return false;
}

/** Valida todos los controles; enfoca el primero inválido. @returns {boolean} */
export function validarFormulario(form) {
  let primero = null;
  for (const control of form.elements) {
    if (!control.willValidate) continue;
    if (!validarControl(form, control) && !primero) primero = control;
  }
  primero?.focus();
  return primero === null;
}

export function limpiarErrores(form) {
  for (const control of form.elements) if (control.willValidate) limpiarErrorCampo(control);
}

/** Busca el control de un campo de la API: name exacto, "comandos[0].comando" o data-campo-api. */
function controlDe(form, campo) {
  // Un grupo de casillas con el mismo name (RadioNodeList) no tiene un único campo: su error va al aviso.
  const control = form.elements[campo] ?? form.querySelector(`[data-campo-api="${CSS.escape(campo)}"]`) ?? form.elements[campo.split('[')[0]] ?? null;
  return control instanceof RadioNodeList ? null : control;
}

/**
 * Muestra el error de la API: cada detalle junto a su campo; el resto en el aviso.
 * @returns {number} cuántos detalles se ubicaron en un campo
 */
export function mostrarErroresApi(form, error, aviso) {
  let ubicados = 0;
  const sueltos = [];
  for (const detalle of error.detalles ?? []) {
    const control = controlDe(form, detalle.campo);
    if (control && control.willValidate !== false) {
      mostrarErrorCampo(control, detalle.mensaje);
      ubicados += 1;
    } else sueltos.push(detalle.mensaje);
  }
  const texto = [error.mensajeUsuario ?? error.message, ...sueltos].join(' ');
  mostrarAviso(aviso, 'error', texto);
  form.querySelector('[aria-invalid="true"]')?.focus();
  return ubicados;
}

/**
 * Conecta el envío completo de un formulario.
 * @param {HTMLFormElement} form
 * @param {{ enviar: (datos:object, form:HTMLFormElement) => Promise<{mensaje:string, datos:any}>,
 *           alExito?: (respuesta:any) => void, validar?: (datos:object, form) => string|null,
 *           limpiarAlExito?: boolean, mostrarExito?: boolean }} opciones
 */
export function conectarFormulario(form, { enviar, alExito, validar, limpiarAlExito = false, mostrarExito = true }) {
  const aviso = form.querySelector('.molecula-aviso');
  const boton = form.querySelector('button[type="submit"]');
  let intentado = false;

  form.addEventListener('input', (evento) => {
    if (intentado && evento.target.willValidate) validarControl(form, evento.target);
  });

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    intentado = true;
    ocultarAviso(aviso);
    if (!validarFormulario(form)) {
      mostrarAviso(aviso, 'error', 'Revise los campos marcados.');
      return;
    }
    const datos = leerFormulario(form);
    const problema = validar?.(datos, form);
    if (problema) {
      mostrarAviso(aviso, 'error', problema);
      return;
    }
    ponerCargando(boton, true);
    try {
      const respuesta = await enviar(datos, form);
      if (mostrarExito) mostrarAviso(aviso, 'exito', respuesta?.mensaje || 'Cambios guardados.');
      if (limpiarAlExito) {
        form.reset();
        intentado = false;
      }
      await alExito?.(respuesta, datos);
    } catch (error) {
      mostrarErroresApi(form, error, aviso);
    } finally {
      ponerCargando(boton, false);
    }
  });

  form.addEventListener('reset', () => {
    intentado = false;
    limpiarErrores(form);
    ocultarAviso(aviso);
  });
}
