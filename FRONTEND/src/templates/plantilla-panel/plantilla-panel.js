/**
 * Plantilla del panel: protege la página y monta el marco común.
 * 1. Sin token → login (con ?volver= para regresar después).
 * 2. Incluye los parciales y pide GET /auth/sesion (rol y permisos vigentes).
 * 3. Sin el permiso de la página → pantalla "acceso denegado".
 * 4. Oculta lo que el rol no puede ver (data-permiso), rellena barra y menú,
 *    conecta cerrar sesión, íconos y modales, y muestra el contenido.
 */
import { sistema } from '../../services/sistema.service.js';
import { RUTAS } from '../../config.js';
import { sesion } from '../../services/sesion.service.js';
import { incluirParciales } from '../parciales.js';
import { definirVerificadorPermisos, aplicarPermisos } from '../../atoms/dato/dato.js';
import { resolverIconos } from '../../atoms/icono/icono.js';
import { ponerTitulo } from '../../atoms/titulo/titulo.js';
import { prepararMenu, conectarMenuMovil } from '../../organisms/menu-lateral/menu-lateral.js';
import { prepararBarra } from '../../organisms/barra-superior/barra-superior.js';
import { conectarModales } from '../../organisms/modal/modal.js';

function irA(destino, parametros = {}) {
  const url = new URL(destino);
  for (const [clave, valor] of Object.entries(parametros)) url.searchParams.set(clave, valor);
  location.replace(url.href);
  return new Promise(() => {}); // la navegación ya empezó
}

async function codigoDeFallo(error) {
  const propio = `${error.estado ? `HTTP ${error.estado} · ` : ''}${error.codigo ?? error.name}`;
  if (error.estado && error.estado < 500) return propio;
  try {
    const { datos } = await sistema.salud();
    return datos.baseDatos === 'conectada' ? propio : `HTTP 503 · BD_DESCONECTADA`;
  } catch (fallo) {
    return `${fallo.estado ? `HTTP ${fallo.estado} · ` : ''}${fallo.codigo ?? propio}`;
  }
}

/** true si el rol de la sesión es "Cliente" (usa el portal "Mi espacio"). */
export function esRolCliente(usuario) {
  return String(usuario?.rol?.nombre ?? '').trim().toLowerCase() === 'cliente';
}

/**
 * @param {{ permiso?: string, titulo?: string, soloCliente?: boolean }} opciones
 *   permiso: 'a.b' o 'a.b|c.d' (basta uno); sin permiso = cualquier usuario autenticado.
 * @returns {Promise<object>} usuario de la sesión ({ id, nombreCompleto, rol, permisos })
 */
export async function montarPanel({ permiso, titulo } = {}) {
  const volver = `${location.pathname}${location.search}`;
  if (!sesion.hayToken()) return irA(RUTAS.login, { motivo: 'sesion', volver });

  let usuario;
  try {
    [usuario] = await Promise.all([sesion.obtener(), incluirParciales(document.body)]);
  } catch (error) {
    const fallo = document.querySelector('[data-fallo-panel]');
    // Solo el código de por qué no cargó: HTTP y código de la API, SIN_CONEXION si el servidor no
    // responde o BD_DESCONECTADA si GET /salud informa que la base de datos no está disponible.
    const codigo = await codigoDeFallo(error);
    fallo.textContent = `No se pudo cargar el sistema · código ${codigo}`;
    fallo.hidden = false;
    document.body.setAttribute('aria-busy', 'false');
    document.querySelector('.plantilla-panel__contenido').hidden = true;
    throw error;
  }

  if (permiso && !permiso.split('|').some((p) => sesion.tienePermiso(p))) {
    return irA(RUTAS.accesoDenegado, { pagina: volver });
  }
  // El cliente usa solo su portal: las pantallas del personal le quedan cerradas aunque
  // comparta algún permiso de lectura (p. ej. el catálogo para su pre-pedido).
  if (permiso && esRolCliente(usuario) && !location.pathname.includes('/pages/cliente/')) {
    return irA(RUTAS.accesoDenegado, { pagina: volver });
  }

  definirVerificadorPermisos((p) => sesion.tienePermiso(p));
  aplicarPermisos(document.body);

  const esCliente = esRolCliente(usuario);
  const menu = document.getElementById('menu-lateral');
  prepararMenu(menu, { esCliente });
  conectarMenuMovil(menu, document.querySelector('[data-alternar-menu]'));
  const tituloPagina = titulo ?? document.querySelector('main h1')?.textContent?.trim();
  prepararBarra(document.querySelector('.organismo-barra'), {
    usuario,
    titulo: tituloPagina,
    esCliente,
    alCerrarSesion: async () => {
      await sesion.cerrar().catch(() => {});
      irA(RUTAS.login, { motivo: 'salida' });
    }
  });
  if (tituloPagina) ponerTitulo(null, tituloPagina);

  resolverIconos(document);
  conectarModales(document);
  document.body.setAttribute('aria-busy', 'false');
  return usuario;
}
