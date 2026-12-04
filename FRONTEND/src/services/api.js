/**
 * src/services/api.js — cliente HTTP único del frontend.
 * ---------------------------------------------------------------------
 * Es el ÚNICO lugar (junto con los demás services/*.js que lo usan) que llama a
 * fetch(). No toca el DOM: solo hace la petición, agrega el token, interpreta el
 * sobre de la API { ok, mensaje, datos, meta } / { ok:false, error } y traduce
 * los fallos a ErrorApi.
 *
 *  - JWT: se guarda en sessionStorage (se borra al cerrar la pestaña). Nunca se
 *    escribe en el HTML ni en la consola.
 *  - 401 con sesión: borra el token y redirige al login (sesión vencida o cerrada).
 *    Un 401 sin token (p. ej. credenciales malas en el login) se devuelve al llamador.
 *  - 403: se devuelve como ErrorApi; la página muestra "sin permiso".
 *  - Red caída o tiempo agotado: ErrorApi con estado 0.
 */
import { CONFIG, RUTAS } from '../config.js';

const CLAVE_TOKEN = 'discoteca.token';
const CLAVE_USUARIO = 'discoteca.usuario';

// ------------------------------------------------------------------ token
export const almacen = Object.freeze({
  leerToken: () => sessionStorage.getItem(CLAVE_TOKEN),
  guardarToken: (token) => sessionStorage.setItem(CLAVE_TOKEN, token),
  leerUsuario() {
    try {
      return JSON.parse(sessionStorage.getItem(CLAVE_USUARIO) ?? 'null');
    } catch {
      return null;
    }
  },
  guardarUsuario: (usuario) => sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario)),
  limpiar() {
    sessionStorage.removeItem(CLAVE_TOKEN);
    sessionStorage.removeItem(CLAVE_USUARIO);
  }
});

// ------------------------------------------------------------------ errores
const MENSAJES_ESTADO = Object.freeze({
  0: 'No se pudo conectar con el servidor. Verifique su conexión o que la API esté encendida.',
  400: 'La petición no es válida.',
  401: 'Su sesión no es válida. Inicie sesión de nuevo.',
  403: 'No tiene permiso para realizar esta acción.',
  404: 'El registro solicitado no existe.',
  409: 'La operación no se puede realizar en el estado actual.',
  422: 'Revise los datos del formulario.',
  500: 'Ocurrió un error en el servidor. Intente de nuevo en unos minutos.',
  502: 'Telegram respondió con un error. Intente de nuevo.',
  503: 'El servicio externo (Telegram) no está disponible en este momento.',
  504: 'El servicio externo (Telegram) no respondió a tiempo.'
});

export class ErrorApi extends Error {
  /**
   * @param {number} estado HTTP (0 = sin conexión)
   * @param {string} codigo error.codigo de la API (VALIDACION, ACCESO_DENEGADO…)
   * @param {string} mensaje error.mensaje de la API
   * @param {Array<{campo:string, mensaje:string}>} detalles errores por campo (422)
   */
  constructor(estado, codigo, mensaje, detalles = []) {
    super(mensaje || MENSAJES_ESTADO[estado] || 'Error inesperado.');
    this.name = 'ErrorApi';
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = Array.isArray(detalles) ? detalles : [];
  }

  /** Mensaje para mostrar a la persona: el de la API si existe; si no, uno por código HTTP. */
  get mensajeUsuario() {
    if (this.estado === 0 || this.estado >= 500) return this.estado === 500 ? MENSAJES_ESTADO[500] : this.message || MENSAJES_ESTADO[this.estado];
    return this.message || MENSAJES_ESTADO[this.estado] || 'Error inesperado.';
  }

  get esValidacion() {
    return this.estado === 422 || this.estado === 400;
  }

  get sinPermiso() {
    return this.estado === 403;
  }
}

// ------------------------------------------------------------------ petición
function construirUrl(ruta, query) {
  const url = new URL(`${CONFIG.API_URL}${ruta}`);
  for (const [clave, valor] of Object.entries(query ?? {})) {
    if (valor === undefined || valor === null || valor === '') continue;
    url.searchParams.set(clave, String(valor));
  }
  return url;
}

function irAlLogin(motivo) {
  almacen.limpiar();
  const volver = `${location.pathname}${location.search}`;
  const destino = new URL(RUTAS.login);
  destino.searchParams.set('motivo', motivo);
  destino.searchParams.set('volver', volver);
  location.replace(destino.href);
}

/**
 * Hace una petición a la API propia.
 * @param {'GET'|'POST'|'PUT'|'PATCH'|'DELETE'} metodo
 * @param {string} ruta ruta relativa a API_URL, p. ej. '/usuarios'
 * @param {{ cuerpo?: object, query?: object, publica?: boolean }} opciones
 * @returns {Promise<{ mensaje: string, datos: any, meta: object|null, estado: number }>}
 */
export async function peticion(metodo, ruta, { cuerpo, query, publica = false } = {}) {
  const token = publica ? null : almacen.leerToken();
  const cabeceras = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(construirUrl(ruta, query), {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(CONFIG.TIEMPO_ESPERA_MS)
    });
  } catch (error) {
    const agotado = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    throw new ErrorApi(0, agotado ? 'TIEMPO_AGOTADO' : 'SIN_CONEXION', agotado ? 'El servidor tardó demasiado en responder.' : MENSAJES_ESTADO[0]);
  }

  if (respuesta.status === 204) return { mensaje: '', datos: null, meta: null, estado: 204 };

  const sobre = await respuesta.json().catch(() => null);

  if (respuesta.status === 401 && token) {
    // Había token y la API lo rechazó: venció, es inválido o la sesión se cerró en otro lado.
    irAlLogin('expirada');
    // La navegación ya empezó: se devuelve una promesa que no se resuelve para no pintar errores.
    return new Promise(() => {});
  }

  if (!respuesta.ok || sobre === null || sobre.ok === false) {
    const error = sobre?.error ?? {};
    throw new ErrorApi(respuesta.status, error.codigo ?? 'DESCONOCIDO', error.mensaje ?? '', error.detalles ?? []);
  }

  return { mensaje: sobre.mensaje ?? '', datos: sobre.datos ?? null, meta: sobre.meta ?? null, estado: respuesta.status };
}

/**
 * Operaciones REST estándar de un recurso (constitución, Principio II).
 * @param {string} base p. ej. '/proveedores'
 */
export function recurso(base) {
  return Object.freeze({
    listar: (query) => peticion('GET', base, { query }),
    obtener: (id) => peticion('GET', `${base}/${id}`),
    crear: (datos) => peticion('POST', base, { cuerpo: datos }),
    actualizar: (id, datos) => peticion('PUT', `${base}/${id}`, { cuerpo: datos }),
    cambiarEstado: (id, datos) => peticion('PATCH', `${base}/${id}/estado`, { cuerpo: datos }),
    eliminar: (id, datos) => peticion('DELETE', `${base}/${id}`, datos ? { cuerpo: datos } : {})
  });
}

/**
 * Recorre todas las páginas de un listado (limit máximo 100) y devuelve los registros.
 * Útil para llenar selects (p. ej. todos los permisos activos).
 * @param {(query:object) => Promise<{datos:Array, meta:object|null}>} listar
 */
export async function listarTodo(listar, query = {}) {
  const registros = [];
  for (let pagina = 1; pagina <= 50; pagina += 1) {
    const { datos, meta } = await listar({ ...query, page: pagina, limit: 100 });
    registros.push(...(datos ?? []));
    if (!meta?.hayPaginaSiguiente) break;
  }
  return registros;
}
