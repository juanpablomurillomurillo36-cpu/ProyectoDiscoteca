/**
 * Puntos de clientes (spec 019 · HU-135, HU-137): búsqueda por nombre, documento o token QR
 * («Cliente no encontrado»), saldo con nivel VIP, movimientos filtrables y canje de recompensas con
 * comprobante C-000001. 409 saldo insuficiente, recompensa no disponible o cliente inactivo.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { puntos, recompensas } from '../../services/puntos.service.js';
import { listarTodo } from '../../services/api.js';
import { sesion } from '../../services/sesion.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'programa_puntos.consultar' });
const idCliente = parametroUrl('cliente');

// Búsqueda: la API exige ?q o ?token; sin criterio no se consulta.
const busqueda = new TablaDatos(document.getElementById('tabla-busqueda'), {
  cargar: (q) => (q.q || q.token ? puntos.clientes(q) : Promise.resolve({ datos: [], meta: null })),
  mensajeVacio: 'Sin resultados. Escriba un nombre, documento o el código del QR.'
});
busqueda.recargar();

if (idCliente) {
  const ficha = document.querySelector('[data-ficha]');
  const indicadores = ficha.querySelector('.plantilla-contenido__indicadores');
  const form = document.getElementById('form-canje');
  const ayudaFalta = form.querySelector('[data-falta]');
  const recibo = ficha.querySelector('[data-recibo]');
  let saldo = 0;
  let opciones = [];
  ficha.hidden = false;

  const bloque = bloqueDeDatos({
    estado: estadoDe(ficha),
    contenido: ficha.querySelector('[data-contenido]'),
    cargar: () => puntos.saldo(idCliente),
    pintar: ({ datos }) => {
      saldo = datos.saldo;
      // Solo los indicadores: el comprobante de canje tiene campos con el mismo nombre.
      rellenar(indicadores, { ...datos, vip: { ...datos.vip, nivel: datos.vip?.nivel?.nombre ?? datos.vip?.nivel ?? '' } });
    }
  });
  const movimientos = new TablaDatos(document.getElementById('tabla-movimientos'), {
    cargar: (q) => puntos.movimientos(idCliente, q),
    mensajeVacio: 'El cliente no tiene movimientos con esos filtros.'
  });

  if (sesion.tienePermiso('programa_puntos.canjes')) {
    opciones = await listarTodo(recompensas.listar, { disponibles: true }).catch(() => []);
    llenarOpciones(form.elements.idRecompensa, opciones, { texto: (r) => `${r.nombre} · ${r.puntosRequeridos} pts` });
    form.elements.idRecompensa.addEventListener('change', () => {
      const r = opciones.find((x) => String(x.id) === form.elements.idRecompensa.value);
      const falta = r ? r.puntosRequeridos - saldo : 0;
      ayudaFalta.hidden = !(falta > 0);
      ayudaFalta.textContent = falta > 0 ? `Le faltan ${falta} puntos para esta recompensa.` : '';
    });
  }

  conectarFormulario(form, {
    enviar: ({ idRecompensa }) => puntos.canjear({ idCliente: Number(idCliente), idRecompensa }),
    limpiarAlExito: true,
    mostrarExito: false,
    alExito: (r) => {
      notificar(r.mensaje);
      rellenar(recibo, r.datos);
      recibo.hidden = false;
      ayudaFalta.hidden = true;
      bloque.recargar();
      movimientos.recargar({ reiniciar: true });
    }
  });
  recibo.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
  bloque.recargar();
  movimientos.recargar();
}
