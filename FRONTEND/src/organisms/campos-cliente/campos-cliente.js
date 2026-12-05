/**
 * Organismo campos del cliente: reglas compartidas.
 *  - esMayorDeEdad(fecha) para validar antes de enviar (la API responde 422 igual).
 *  - modoCampos(raiz, { soloBasicos, correoObligatorio }) oculta los campos opcionales
 *    (registro rápido en puerta) y marca el correo como obligatorio (registro en línea).
 *    Los ocultos se deshabilitan para que no se envíen.
 *  - conectarUbicacion / fijarUbicacion: departamento y municipio de la DIVIPOLA.
 */
import { ubicaciones } from '../../services/ubicaciones.service.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';

export function esMayorDeEdad(fecha, edad = 18) {
  if (!fecha) return false;
  const nacimiento = new Date(`${fecha}T00:00:00`);
  const limite = new Date();
  limite.setFullYear(limite.getFullYear() - edad);
  return nacimiento <= limite;
}

export function modoCampos(raiz, { soloBasicos = false, correoObligatorio = false } = {}) {
  raiz.querySelectorAll('[data-campo-opcional]').forEach((bloque) => {
    // Registro rápido en puerta (2026-12-05): solo datos de la persona; el teléfono (obligatorio en un cliente) no se pide.
    const ocultar = soloBasicos;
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

/*
 * Departamento → municipio (DIVIPOLA del DANE). El <select data-departamento> no se envía
 * (está dentro de [data-ignorar]); se envía codigoMunicipio, y la API pone ciudad y departamento.
 */
const departamentoDe = (codigoMunicipio) => (codigoMunicipio ? String(codigoMunicipio).slice(0, 2) : '');

async function cargarMunicipios(municipio, codigoDepartamento, seleccionado = '') {
  municipio.disabled = true;
  if (!codigoDepartamento) {
    llenarOpciones(municipio, []);
    municipio.options[0].textContent = 'Primero elija el departamento';
    return;
  }
  municipio.options[0].textContent = 'Cargando…';
  const { datos } = await ubicaciones.municipios(codigoDepartamento);
  llenarOpciones(municipio, datos, { valor: 'codigo', texto: (m) => (m.tipo === 'municipio' ? m.nombre : `${m.nombre} (${m.tipo === 'isla' ? 'isla' : 'área no municipalizada'})`), seleccionado });
  municipio.options[0].textContent = 'Seleccione el municipio…';
  municipio.disabled = false;
}

/** Conecta los dos selects de ubicación de `raiz` y carga los departamentos. */
export async function conectarUbicacion(raiz) {
  const departamento = raiz.querySelector('[data-departamento]');
  const municipio = raiz.querySelector('[data-municipio]');
  if (!departamento || !municipio) return;
  departamento.addEventListener('change', () => cargarMunicipios(municipio, departamento.value).catch(() => { municipio.options[0].textContent = 'No se pudieron cargar los municipios'; }));
  const { datos } = await ubicaciones.departamentos();
  llenarOpciones(departamento, datos, { valor: 'codigo' });
  municipio.disabled = true;
}

/** Deja elegidos el departamento y el municipio de un registro (al editar o al ver el perfil). */
export async function fijarUbicacion(raiz, codigoMunicipio) {
  const departamento = raiz.querySelector('[data-departamento]');
  const municipio = raiz.querySelector('[data-municipio]');
  if (!departamento || !municipio) return;
  departamento.value = departamentoDe(codigoMunicipio);
  await cargarMunicipios(municipio, departamento.value, codigoMunicipio ?? '');
}
