/**
 * Mis pedidos (cliente · spec 016 HU-118): pedidos propios con productos, total y estado.
 * Nota: la API no da al rol Cliente un catálogo de productos (GET /productos → 403), por eso el
 * pre-pedido se hace con el mesero; aquí solo se consultan.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { misPedidos } from '../../services/pedidos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';

await montarPanel({ permiso: 'pedidos.propios', titulo: 'Mis pedidos' });
const conTexto = (p) => ({ ...p, itemsTexto: (p.items ?? []).map((i) => `${i.cantidad} × ${i.nombre}`).join(', ') });
new TablaDatos(document.getElementById('tabla-mis-pedidos'), {
  cargar: async (q) => {
    const r = await misPedidos.listar(q);
    return { ...r, datos: (r.datos ?? []).map(conTexto) };
  },
  mensajeVacio: 'Aún no tiene pedidos.'
}).recargar();
