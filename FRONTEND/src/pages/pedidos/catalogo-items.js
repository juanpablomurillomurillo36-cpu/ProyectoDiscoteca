/**
 * Catálogo combinado de productos y servicios para las líneas de pedidos y ventas (specs 016, 017).
 * Cada opción lleva una clave "p<id>" (producto) o "s<id>" (servicio) para un solo <select>;
 * aLineasApi() la convierte en { idProducto | idServicio, cantidad } como pide la API.
 */
import { productos } from '../../services/productos.service.js';
import { servicios } from '../../services/servicios.service.js';
import { listarTodo } from '../../services/api.js';
import { formatear } from '../../atoms/dato/dato.js';

export async function cargarCatalogo() {
  const [listaProductos, listaServicios] = await Promise.all([
    listarTodo(productos.listar, { estado: 'activo', sort: 'nombre' }),
    servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => r.datos)
  ]);
  return [
    ...listaProductos.map((p) => ({ id: `p${p.id}`, nombre: p.nombre, precio: Number(p.precioVenta), existencia: p.existencia, contieneAlcohol: p.contieneAlcohol })),
    ...listaServicios.map((s) => ({ id: `s${s.id}`, nombre: s.nombre, precio: Number(s.precio), servicio: true }))
  ];
}

/** Texto de cada opción: nombre, precio y existencia (o "servicio"). */
export const textoItem = (i) => `${i.nombre} · ${formatear(i.precio, 'moneda')} · ${i.servicio ? 'servicio' : `existencia ${i.existencia}`}${i.contieneAlcohol ? ' · +18' : ''}`;

/** El producto no tiene unidades (los servicios siempre están disponibles). */
export const agotado = (i) => !i.servicio && Number(i.existencia ?? 0) <= 0;

/** Para el cliente (2026-12-05): sin la existencia; los agotados dicen "No disponible". */
export const textoItemCliente = (i) => `${i.nombre} · ${formatear(i.precio, 'moneda')}${i.contieneAlcohol ? ' · +18' : ''}${agotado(i) ? ' · No disponible' : ''}`;

/** Unidades que el cliente puede pedir de un ítem (null = sin límite). */
export const limiteItem = (i) => (i.servicio ? null : Math.max(0, Number(i.existencia ?? 0)));

/** Clave del <select> a partir de un ítem de la API ({ tipo, idProducto, idServicio }). */
export const claveDeItem = (item) => (item.idProducto ? `p${item.idProducto}` : `s${item.idServicio}`);

/** Líneas leídas de ListaLineas → ítems de la API. Conserva los demás campos (p. ej. descuento). */
export function aLineasApi(lineas) {
  return lineas.map(({ clave, ...resto }) => {
    const id = Number(String(clave).slice(1));
    return String(clave).startsWith('p') ? { idProducto: id, ...resto } : { idServicio: id, ...resto };
  });
}
