/**
 * Detalle de producto (spec 005 · HU-26, HU-28, HU-29): existencia inicial (409 si ya tiene),
 * ajustes de entrada/salida (409 si queda negativa o supera el máximo), límites y kárdex.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { productos } from '../../services/productos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { marcarAlerta } from '../../molecules/tarjeta-dato/tarjeta-dato.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'productos.ver', titulo: 'Detalle de producto' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');

const kardex = new TablaDatos(document.getElementById('tabla-kardex'), {
  cargar: (query) => productos.movimientos(id, query),
  mensajeVacio: 'El producto aún no tiene movimientos.'
});

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: async () => {
    const [producto, movimientos] = await Promise.all([productos.obtener(id), productos.movimientos(id, { limit: 1 })]);
    return { datos: { ...producto.datos, sinMovimientos: (movimientos.meta?.total ?? 0) === 0 } };
  },
  pintar: ({ datos }) => {
    rellenar(main, datos);
    marcarAlerta(main.querySelector('[data-tarjeta-existencia]'), datos.enAlerta);
    rellenarFormulario(document.getElementById('form-limites'), datos);
    kardex.recargar({ reiniciar: true });
  }
});

const alGuardar = (r) => {
  notificar(r.mensaje);
  bloque.recargar();
};
const formInicial = document.getElementById('form-inicial');
formInicial.elements.fecha.value = new Date().toLocaleDateString('en-CA');
conectarFormulario(formInicial, { enviar: (d) => productos.existenciaInicial(id, d), mostrarExito: false, alExito: alGuardar });
conectarFormulario(document.getElementById('form-ajuste'), { enviar: (d) => productos.ajustar(id, d), limpiarAlExito: true, mostrarExito: false, alExito: alGuardar });
conectarFormulario(document.getElementById('form-limites'), {
  validar: (d) => (d.stockMinimo >= d.stockMaximo ? 'El stock mínimo debe ser menor que el stock máximo.' : null),
  enviar: (d) => productos.limites(id, d),
  mostrarExito: false,
  alExito: alGuardar
});

bloque.recargar();
