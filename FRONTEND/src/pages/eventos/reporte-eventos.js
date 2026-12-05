/** Reportes de eventos (spec 014 · HU-93) y de fichas técnicas por temática (HU-98), en pestañas. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { montarReporte } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { eventos, fichasTecnicas } from '../../services/eventos.service.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';
import { pintarFilas } from '../../organisms/tabla-datos/tabla-datos.js';
import { abrirModal } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'eventos.reporte|fichas_tecnicas.reporte' });

const reportes = {
  'pan-eventos': () => montarReporte({ form: document.getElementById('filtros-eventos'), cargar: (f) => eventos.reporte({ ...f, formato: 'json' }) }),
  'pan-fichas': () =>
    montarReporte({
      form: document.getElementById('filtros-fichas'),
      cargar: async (f) => {
        const r = await fichasTecnicas.reporte({ ...f, formato: 'json' });
        // Una fila por ficha (la API agrupa por temática).
        return { ...r, datos: { ...r.datos, filas: r.datos.porTematica.flatMap((g) => g.detalle.map((d) => ({ tematica: g.tematica, ...d }))) } };
      }
    })
};
const montados = new Set();
conectarPestanas(document.querySelector('[data-pestanas]'), (panel) => {
  if (montados.has(panel)) return;
  montados.add(panel);
  reportes[panel]().recargar();
});

// Asistentes de un evento del reporte (GET /eventos/:id/asistentes).
const dialogoAsistentes = document.getElementById('dialogo-asistentes');
document.getElementById('filtros-eventos').closest('section').addEventListener('click', async (evento) => {
  const boton = evento.target.closest('button[data-accion="asistentes"]');
  if (!boton) return;
  boton.disabled = true;
  try {
    const { datos } = await eventos.asistentes(boton.value);
    dialogoAsistentes.querySelector('[data-evento-asistentes]').textContent = boton.closest('tr').querySelector('[data-campo="nombre"]').textContent;
    dialogoAsistentes.querySelector('[data-total-asistentes]').textContent = String(datos.length);
    dialogoAsistentes.querySelector('[data-sin-asistentes]').hidden = datos.length > 0;
    pintarFilas(dialogoAsistentes.querySelector('[data-lista-asistentes]'), datos);
    abrirModal(dialogoAsistentes);
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});
