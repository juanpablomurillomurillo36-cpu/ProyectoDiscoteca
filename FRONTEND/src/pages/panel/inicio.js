/**
 * Inicio del panel (tablero). Cada tarjeta se consulta solo si el rol tiene su permiso
 * (las que no, ya quedaron ocultas por data-permiso). Un fallo marca la tarjeta con "—".
 */
import { montarPanel, esRolCliente } from '../../templates/plantilla-panel/plantilla-panel.js';
import { ingresos } from '../../services/entradas.service.js';
import { reservas } from '../../services/reservas.service.js';
import { productos } from '../../services/productos.service.js';
import { indicadores } from '../../services/indicadores.service.js';
import { sistema } from '../../services/sistema.service.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { marcarAlerta } from '../../molecules/tarjeta-dato/tarjeta-dato.js';
import { pintarFilas } from '../../organisms/tabla-datos/tabla-datos.js';
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';

const usuario = await montarPanel({ titulo: 'Inicio' });
if (esRolCliente(usuario)) location.replace('../cliente/mi-perfil.html');

rellenar(document.querySelector('.organismo-encabezado'), usuario);

const tarjeta = (nombre) => document.querySelector(`[data-tarjeta="${nombre}"]`);

async function llenarTarjeta(nombre, consulta, { alerta } = {}) {
  const el = tarjeta(nombre);
  if (el.hidden) return;
  try {
    const datos = await consulta();
    rellenar(el, datos);
    marcarAlerta(el, Boolean(alerta?.(datos)));
  } catch {
    el.querySelector('.molecula-tarjeta-dato__valor').textContent = '—';
    el.querySelector('.molecula-tarjeta-dato__nota').textContent = 'No se pudo consultar';
  }
}

llenarTarjeta('ocupacion', async () => (await ingresos.ocupacion()).datos, { alerta: (d) => d.alerta });
llenarTarjeta('reservas', async () => ({ total: (await reservas.listar({ estado: 'pendiente', limit: 1 })).meta?.total ?? 0 }));
llenarTarjeta('alertas', async () => ({ total: ((await productos.alertas()).datos ?? []).length }), { alerta: (d) => d.total > 0 });
llenarTarjeta('ventas', async () => (await indicadores.ventasMensuales()).datos);
llenarTarjeta(
  'sistema',
  async () => {
    const [salud, info] = await Promise.all([sistema.salud(), sistema.info()]);
    return { estado: salud.datos.api === 'activa' ? 'En línea' : 'Con fallas', baseDatos: salud.datos.baseDatos, version: `v${info.datos.version}` };
  },
  { alerta: (d) => d.baseDatos !== 'conectada' }
);

const seccion = document.getElementById('proximas-reservas');
async function cargarReservas() {
  if (seccion.hidden) return;
  const estado = seccion.querySelector('.molecula-estado');
  const tabla = seccion.querySelector('.organismo-tabla__desplazable');
  mostrarEstado(estado, 'cargando');
  tabla.hidden = true;
  try {
    const { datos } = await reservas.listar({ estado: 'pendiente', limit: 5, sort: 'fecha' });
    pintarFilas(seccion.querySelector('[data-lista]'), datos);
    tabla.hidden = datos.length === 0;
    mostrarEstado(estado, datos.length ? 'listo' : 'vacio', 'No hay reservas pendientes por confirmar.');
  } catch (error) {
    mostrarEstado(estado, 'error', error.mensajeUsuario);
  }
}
alReintentar(seccion.querySelector('.molecula-estado'), cargarReservas);
cargarReservas();
