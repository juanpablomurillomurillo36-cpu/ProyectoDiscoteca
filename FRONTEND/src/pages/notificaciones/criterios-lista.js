/**
 * Apoyo de las páginas de listas (spec 018 · HU-131): traduce los criterios { categoria, nivelVip,
 * soloVip, ciudad, codigoMunicipio, genero, mesNacimiento } a texto legible con los nombres de
 * categorías, niveles VIP y municipios.
 * No toca el DOM: solo devuelve datos.
 */
import { categoriasClientes } from '../../services/clientes.service.js';
import { nivelesVip } from '../../services/vip.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';
import { ubicaciones } from '../../services/ubicaciones.service.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Agrega a `catalogos.municipios` (Map código → nombre) los municipios de los criterios dados. */
export async function cargarMunicipios(catalogos, listaDeCriterios) {
  catalogos.municipios ??= new Map();
  const departamentos = new Set(listaDeCriterios.map((c) => c?.codigoMunicipio).filter((cod) => cod && !catalogos.municipios.has(cod)).map((cod) => String(cod).slice(0, 2)));
  await Promise.all([...departamentos].map((dep) => ubicaciones.municipios(dep).then(({ datos }) => datos.forEach((m) => catalogos.municipios.set(m.codigo, m.nombre))).catch(() => {})));
  return catalogos;
}

/** Carga categorías y niveles (si la sesión puede verlos); sin permiso, quedan vacíos. */
export async function cargarCatalogosCriterios() {
  const [categorias, niveles] = await Promise.all([
    sesion.tienePermiso('categorias_clientes.ver') ? listarTodo(categoriasClientes.listar).catch(() => []) : [],
    sesion.tienePermiso('clientes_vip.ver') ? listarTodo(nivelesVip.listar).catch(() => []) : []
  ]);
  return { categorias, niveles };
}

/** "Categoría: Frecuente · Solo VIP · Ciudad: Medellín", "Solo miembros manuales" o, si es automática sin criterios, "Todos…". */
export function describirCriterios(criterios, { categorias = [], niveles = [], municipios } = {}, automatica = false) {
  const c = criterios ?? {};
  const nombre = (lista, id) => lista.find((x) => String(x.id) === String(id))?.nombre ?? `#${id}`;
  const partes = [];
  if (c.categoria) partes.push(`Categoría: ${nombre(categorias, c.categoria)}`);
  if (c.nivelVip) partes.push(`Nivel VIP: ${nombre(niveles, c.nivelVip)}`);
  if (c.soloVip) partes.push('Solo VIP');
  if (c.ciudad) partes.push(`Ciudad: ${c.ciudad}`);
  if (c.codigoMunicipio) partes.push(`Ciudad: ${municipios?.get(c.codigoMunicipio) ?? c.codigoMunicipio}`);
  if (c.genero) partes.push(`Género: ${c.genero.charAt(0).toUpperCase()}${c.genero.slice(1)}`);
  if (c.mesNacimiento) partes.push(`Cumpleaños en ${MESES[Number(c.mesNacimiento) - 1] ?? c.mesNacimiento}`);
  return partes.join(' · ') || (automatica ? 'Todos los que aceptan notificaciones' : 'Solo miembros manuales');
}
