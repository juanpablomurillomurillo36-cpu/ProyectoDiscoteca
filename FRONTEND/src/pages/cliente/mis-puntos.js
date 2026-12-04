/** Mis puntos (cliente · spec 019 HU-139): saldo, recompensas con cuánto falta y movimientos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { puntos } from '../../services/puntos.service.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'clientes.perfil', titulo: 'Mis puntos' });
const main = document.getElementById('contenido');
bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: () => puntos.misPuntos(),
  pintar: ({ datos }) => {
    // Avance hacia cada recompensa (0–100) para la barra <progress max="100">.
    const vista = { ...datos, recompensas: (datos.recompensas ?? []).map((r) => ({ ...r, avance: Math.min(100, Math.round((datos.saldo / r.puntosRequeridos) * 100)) })) };
    rellenar(main, vista);
    pintarListas(main, vista);
  }
}).recargar();
