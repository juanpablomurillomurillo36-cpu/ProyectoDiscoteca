/**
 * Administración del bot de Telegram (spec 022 · HU-149..HU-154): perfil en vivo, comandos, pausa
 * o reanudación de la recepción (polling), vínculos (desvincular y mensaje de prueba) y bitácora de envíos.
 * La API es la única que habla con Telegram: 502/503/504 llegan como ErrorApi con su mensaje.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { telegram } from '../../services/telegram.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { confirmar, abrirModal, cerrarModal } from '../../organisms/modal/modal.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';
import { mostrarErrorCampo } from '../../molecules/campo-formulario/campo-formulario.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { resolverIconos } from '../../atoms/icono/icono.js';

await montarPanel({ permiso: 'telegram.administrar' });
const MAX_COMANDOS = 100;

// ------------------------------------------------------------------ perfil
const panelPerfil = document.getElementById('pan-perfil');
const formPerfil = document.getElementById('form-perfil');
const formComandos = document.getElementById('form-comandos');
const perfil = bloqueDeDatos({
  estado: estadoDe(panelPerfil),
  contenido: panelPerfil.querySelector('[data-contenido]'),
  cargar: () => telegram.perfilBot(),
  pintar: ({ datos }) => {
    rellenar(panelPerfil, datos);
    rellenarFormulario(formPerfil, datos);
    pintarComandos(datos.comandos ?? []);
  }
});
// "Consultar en vivo": estado de la conexión sin caché (GET /telegram/estado?fresco=true).
// Solo actualiza las tarjetas (bot, recepción, latencia) y los botones de pausa; no toca el formulario.
panelPerfil.querySelector('[data-refrescar]').addEventListener('click', async ({ currentTarget: boton }) => {
  boton.disabled = true;
  try {
    const { datos, mensaje } = await telegram.estado(true);
    rellenar(panelPerfil.querySelector('.plantilla-contenido__indicadores'), datos);
    rellenar(boton.parentElement, datos);
    notificar(mensaje, 'info');
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});
conectarFormulario(formPerfil, {
  enviar: (datos) => telegram.actualizarPerfil(datos),
  alExito: ({ datos }) => datos && rellenar(panelPerfil, datos)
});
panelPerfil.addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-polling]');
  if (!boton) return;
  const activo = boton.dataset.polling === 'true';
  cambiarEstado({
    confirmar,
    notificar,
    titulo: activo ? 'Reanudar recepción' : 'Pausar recepción',
    mensaje: activo ? 'El bot volverá a leer los mensajes (/start, /baja, /ayuda).' : 'Mientras esté pausada, el bot no responde ni procesa vínculos nuevos. Los envíos de campañas siguen funcionando.',
    textoConfirmar: activo ? 'Reanudar' : 'Pausar',
    peligro: !activo,
    accion: () => telegram.cambiarPolling(activo),
    alTerminar: () => perfil.recargar()
  });
});

// ------------------------------------------------------------------ comandos
const listaComandos = formComandos.querySelector('[data-comandos]');
const plantillaComando = listaComandos.querySelector('template');
const sinComandos = formComandos.querySelector('[data-sin-comandos]');
const botonAgregar = formComandos.querySelector('[data-agregar-comando]');
const filas = () => [...listaComandos.querySelectorAll('li')];

function actualizarContadores() {
  sinComandos.hidden = filas().length > 0;
  botonAgregar.disabled = filas().length >= MAX_COMANDOS;
}
function agregarFila({ comando = '', descripcion = '' } = {}) {
  const fila = plantillaComando.content.firstElementChild.cloneNode(true);
  fila.querySelector('[name="comando"]').value = comando;
  fila.querySelector('[name="descripcionComando"]').value = descripcion;
  resolverIconos(fila);
  listaComandos.append(fila);
  actualizarContadores();
  return fila;
}
function pintarComandos(comandos) {
  filas().forEach((f) => f.remove());
  comandos.forEach((c) => agregarFila(c));
  actualizarContadores();
}
botonAgregar.addEventListener('click', () => agregarFila().querySelector('input').focus());
listaComandos.addEventListener('click', (e) => {
  if (!e.target.closest('[data-quitar]')) return;
  e.target.closest('li').remove();
  actualizarContadores();
});

conectarFormulario(formComandos, {
  validar: () => {
    const nombres = filas().map((f) => f.querySelector('[name="comando"]').value.trim());
    const repetido = nombres.find((n, i) => nombres.indexOf(n) !== i);
    return repetido ? `El comando /${repetido} está repetido.` : null;
  },
  enviar: async () => {
    const comandos = filas().map((f) => ({ comando: f.querySelector('[name="comando"]').value.trim(), descripcion: f.querySelector('[name="descripcionComando"]').value.trim() }));
    try {
      return await telegram.actualizarComandos(comandos);
    } catch (error) {
      // 422 comandos[i].comando / comandos[i].descripcion → el campo de esa fila.
      const sueltos = (error.detalles ?? []).filter((d) => {
        const m = /^comandos\[(\d+)\]\.(comando|descripcion)$/.exec(d.campo);
        const control = m && filas()[Number(m[1])]?.querySelector(m[2] === 'comando' ? '[name="comando"]' : '[name="descripcionComando"]');
        if (control) mostrarErrorCampo(control, d.mensaje);
        return !control;
      });
      error.detalles = sueltos;
      throw error;
    }
  },
  alExito: ({ datos }) => datos?.comandos && pintarComandos(datos.comandos)
});

// ------------------------------------------------------------------ vínculos
const dialogoMensaje = document.getElementById('dialogo-mensaje');
const formMensaje = dialogoMensaje.querySelector('form');
const destinatario = dialogoMensaje.querySelector('[data-destinatario]');
let vinculoActual = null;
const vinculos = new TablaDatos(document.getElementById('tabla-vinculos'), { cargar: (q) => telegram.vinculos(q), mensajeVacio: 'No hay vínculos con esos filtros.' });
vinculos.alAccion({
  mensaje: (v) => {
    vinculoActual = v;
    formMensaje.reset();
    destinatario.textContent = `${v.titular.nombre} (${v.usuarioTelegram ? `@${v.usuarioTelegram}` : v.chat})`;
    abrirModal(dialogoMensaje);
  },
  desactivar: (v) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: 'Desvincular Telegram',
      mensaje: `${v.titular.nombre} dejará de recibir mensajes por Telegram (recibirá por correo). Podrá vincularse de nuevo con un enlace.`,
      textoConfirmar: 'Desvincular',
      peligro: true,
      pedirMotivo: true,
      etiquetaMotivo: 'Motivo (opcional)',
      accion: (motivo) => telegram.desactivarVinculo(v.id, motivo || undefined),
      alTerminar: () => vinculos.recargar()
    })
});
conectarFormulario(formMensaje, {
  enviar: ({ texto }) => telegram.enviarPrueba({ idVinculo: vinculoActual.id, texto }),
  mostrarExito: false,
  alExito: (r) => {
    cerrarModal(dialogoMensaje);
    notificar(r.mensaje || 'Mensaje enviado.');
  }
});

// ------------------------------------------------------------------ envíos
const envios = new TablaDatos(document.getElementById('tabla-envios'), { cargar: (q) => telegram.envios(q), mensajeVacio: 'No hay envíos con esos filtros.' });

// Perfil y comandos salen de la misma consulta (la pestaña Perfil abre primero); las tablas se cargan al abrir su pestaña.
const CARGAS = { 'pan-perfil': () => perfil.recargar(), 'pan-vinculos': () => vinculos.recargar(), 'pan-envios': () => envios.recargar() };
const abiertas = new Set();
conectarPestanas(document.querySelector('[data-pestanas]'), (panel) => {
  if (abiertas.has(panel) || !CARGAS[panel]) return;
  abiertas.add(panel);
  CARGAS[panel]();
});
