/**
 * Mis puntos (cliente · spec 019 HU-139): saldo, recompensas que ya puede canjear y movimientos.
 * 2026-12-05: sin barra de avance; solo se listan las recompensas activas que alcanza con su saldo
 * (las crea y edita el administrador en Puntos › Recompensas).
 */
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
    const vista = { ...datos, recompensas: (datos.recompensas ?? []).filter((r) => r.alcanzable) };
    rellenar(main, vista);
    pintarListas(main, vista);
  }
}).recargar();
