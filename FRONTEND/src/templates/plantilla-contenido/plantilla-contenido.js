/**
 * Plantilla de contenido: carga un bloque (detalle, reporte, tarjeta) mostrando sus
 * estados cargando / vacío / error que ya existen en el HTML.
 */
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';
import { mostrarAviso, ocultarAviso } from '../../molecules/aviso/aviso.js';
import { rellenar, leerRuta } from '../../atoms/dato/dato.js';
import { leerFormulario } from '../../organisms/formulario/formulario.js';
import { pintarFilas, TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

/**
 * Estado de carga propio de un contenedor (el parcial queda dentro de su <div data-parcial>),
 * sin tomar los de tablas o tarjetas internas.
 */
export function estadoDe(contenedor) {
  return contenedor.querySelector(':scope > .molecula-estado, :scope > [data-parcial="estado-carga"] > .molecula-estado');
}

/**
 * @param {{ estado: HTMLElement, contenido?: HTMLElement, cargar: () => Promise<any>,
 *           pintar: (respuesta:any) => void, estaVacio?: (respuesta:any) => boolean,
 *           mensajeVacio?: string }} o
 * @returns {{ recargar: () => Promise<any> }}
 */
export function bloqueDeDatos({ estado, contenido, cargar, pintar, estaVacio, mensajeVacio }) {
  async function recargar() {
    mostrarEstado(estado, 'cargando');
    if (contenido) contenido.hidden = true;
    try {
      const respuesta = await cargar();
      if (estaVacio?.(respuesta)) {
        mostrarEstado(estado, 'vacio', mensajeVacio);
        return respuesta;
      }
      pintar(respuesta);
      if (contenido) contenido.hidden = false;
      mostrarEstado(estado, 'listo');
      return respuesta;
    } catch (error) {
      mostrarEstado(estado, 'error', error.mensajeUsuario ?? error.message);
      return null;
    }
  }
  alReintentar(estado, recargar);
  return { recargar };
}

/**
 * Acción de cambio de estado con confirmación (activar, inactivar, anular…).
 * Muestra el modal de confirmación, llama a la API, notifica y recarga.
 * @returns {Promise<boolean>} true si se aplicó
 */
export async function cambiarEstado({ confirmar, notificar, titulo, mensaje, textoConfirmar = 'Confirmar', peligro = false, pedirMotivo = false, motivoObligatorio = false, etiquetaMotivo, accion, alTerminar }) {
  const respuesta = await confirmar({ titulo, mensaje, textoConfirmar, peligro, pedirMotivo, motivoObligatorio, etiquetaMotivo });
  if (!respuesta) return false;
  try {
    const r = await accion(respuesta.motivo);
    notificar(r?.mensaje || 'Cambio aplicado.');
    await alTerminar?.(r);
    return true;
  } catch (error) {
    const detalle = (error.detalles ?? []).map((d) => d.mensaje).join(' ');
    notificar(`${error.mensajeUsuario ?? error.message}${detalle ? ` ${detalle}` : ''}`, 'error');
    return false;
  }
}

/** Texto "activo" ↔ "inactivo" para alternar estados. */
export const estadoOpuesto = (estado) => (estado === 'activo' ? 'inactivo' : 'activo');

/**
 * Reporte: formulario de filtros + bloque de resultados.
 * Al enviar el formulario consulta la API y rellena el bloque: data-campo con los totales y
 * cada <tbody data-lista="ruta"> con la lista de esa ruta (clonando su <template>).
 * Un [data-vacio-lista] dentro de la misma sección se muestra si esa lista viene vacía.
 * @param {{ form: HTMLFormElement, cargar: (filtros:object) => Promise, alPintar?: (datos) => void,
 *           validar?: (filtros) => string|null }} o
 */
export function montarReporte({ form, cargar, alPintar, validar }) {
  // El bloque de resultados es hermano del formulario (en <main> o dentro de un panel de pestañas).
  const contenedor = form.parentElement;
  const estado = estadoDe(contenedor);
  const contenido = contenedor.querySelector(':scope > [data-contenido]');
  const aviso = form.querySelector('.molecula-aviso');
  const bloque = bloqueDeDatos({
    estado,
    contenido,
    cargar: () => cargar(leerFormulario(form)),
    pintar: ({ datos }) => {
      rellenar(contenido, datos);
      pintarListas(contenido, datos);
      alPintar?.(datos);
    }
  });
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    ocultarAviso(aviso);
    const filtros = leerFormulario(form);
    const problema = filtros.desde && filtros.hasta && filtros.desde > filtros.hasta ? 'La fecha inicial no puede ser posterior a la final.' : validar?.(filtros);
    if (problema) {
      mostrarAviso(aviso, 'error', problema);
      return;
    }
    bloque.recargar();
  });
  return bloque;
}

/**
 * Pinta cada [data-lista="ruta"] del contenedor con la lista de esa ruta en "datos"
 * (clonando su <template>). Un [data-vacio-lista] de la misma sección se muestra si viene vacía.
 */
export function pintarListas(contenedor, datos) {
  contenedor.querySelectorAll('[data-lista]').forEach((lista) => {
    if (!lista.dataset.lista) return;
    const registros = leerRuta(datos, lista.dataset.lista) ?? [];
    pintarFilas(lista, Array.isArray(registros) ? registros : []);
    const seccion = lista.closest('section, [data-seccion]');
    const vacio = seccion?.querySelector('[data-vacio-lista]');
    if (vacio) vacio.hidden = registros.length > 0;
  });
}

/**
 * Página de catálogo estándar: tabla con filtros + diálogo crear/editar + activar/inactivar.
 * Botones de la fila: data-accion="editar" y data-accion="estado"; botón [data-nuevo] en el encabezado.
 * @param {{ tabla: HTMLElement, dialogo?: HTMLDialogElement, servicio: object, titulos?: object,
 *           nombre: (registro) => string, mensajeVacio?: string, preparar?: Function,
 *           antesDeAbrir?: Function, acciones?: object, filtrosFijos?: object, estadoInactivo?: string,
 *           inactivar?: (id) => Promise, actualizar?: (id, datos) => Promise }} o
 *   inactivar: baja lógica propia del recurso (DELETE) en lugar de PATCH /estado.
 *   actualizar: reemplaza el PUT por defecto (p. ej. edición parcial con PATCH).
 */
export function conectarCatalogo({ tabla, dialogo, servicio, titulos, nombre, mensajeVacio, preparar, antesDeAbrir, acciones = {}, filtrosFijos, estadoInactivo = 'inactivo', inactivar, actualizar = (id, datos) => servicio.actualizar(id, datos) }) {
  const lista = new TablaDatos(tabla, { cargar: (query) => servicio.listar(query), mensajeVacio });
  if (filtrosFijos) lista.fijarFiltros(filtrosFijos);
  const formulario = dialogo
    ? dialogoFormulario(dialogo, {
        crear: (datos) => servicio.crear(datos),
        actualizar,
        titulos,
        notificar,
        preparar,
        antesDeAbrir,
        alGuardar: () => lista.recargar()
      })
    : null;
  document.querySelector('[data-nuevo]')?.addEventListener('click', () => formulario?.nuevo());
  lista.alAccion({
    // Se edita el registro vigente del servidor (GET /recurso/:id), no la copia de la lista.
    editar: async (registro, boton) => {
      if (!formulario) return;
      boton.disabled = true;
      try {
        formulario.editar((await servicio.obtener(registro.id)).datos);
      } catch (error) {
        notificar(error.mensajeUsuario ?? error.message, 'error');
      } finally {
        boton.disabled = false;
      }
    },
    estado: (registro) => {
      const activo = registro.estado !== estadoInactivo;
      const nuevo = activo ? estadoInactivo : 'activo';
      return cambiarEstado({
        confirmar,
        notificar,
        titulo: activo ? 'Inactivar' : 'Activar',
        mensaje: `¿Desea ${activo ? 'inactivar' : 'activar'} ${nombre(registro)}?`,
        textoConfirmar: activo ? 'Inactivar' : 'Activar',
        peligro: activo,
        accion: async () => {
          if (!activo || !inactivar) return servicio.cambiarEstado(registro.id, { estado: nuevo });
          await inactivar(registro.id);
          return { mensaje: `Se inactivó ${nombre(registro)}.` };
        },
        alTerminar: () => lista.recargar()
      });
    },
    ...acciones
  });
  lista.recargar();
  return { tabla: lista, formulario };
}
