/**
 * Apoyo de las páginas de listas (spec 018 · HU-131): traduce los criterios { categoria, nivelVip,
 * soloVip, ciudad, genero } a texto legible con los nombres de categorías y niveles VIP.
 * No toca el DOM: solo devuelve datos.
 */
import { categoriasClientes } from '../../services/clientes.service.js';
import { nivelesVip } from '../../services/vip.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';

/** Carga categorías y niveles (si la sesión puede verlos); sin permiso, quedan vacíos. */
export async function cargarCatalogosCriterios() {
  const [categorias, niveles] = await Promise.all([
    sesion.tienePermiso('categorias_clientes.ver') ? listarTodo(categoriasClientes.listar).catch(() => []) : [],
    sesion.tienePermiso('clientes_vip.ver') ? listarTodo(nivelesVip.listar).catch(() => []) : []
  ]);
  return { categorias, niveles };
}

/** "Categoría: Frecuente · Solo VIP · Ciudad: Medellín" o "Solo miembros manuales". */
export function describirCriterios(criterios, { categorias = [], niveles = [] } = {}) {
  const c = criterios ?? {};
  const nombre = (lista, id) => lista.find((x) => String(x.id) === String(id))?.nombre ?? `#${id}`;
  const partes = [];
  if (c.categoria) partes.push(`Categoría: ${nombre(categorias, c.categoria)}`);
  if (c.nivelVip) partes.push(`Nivel VIP: ${nombre(niveles, c.nivelVip)}`);
  if (c.soloVip) partes.push('Solo VIP');
  if (c.ciudad) partes.push(`Ciudad: ${c.ciudad}`);
  if (c.genero) partes.push(`Género: ${c.genero}`);
  return partes.join(' · ') || 'Solo miembros manuales';
}
