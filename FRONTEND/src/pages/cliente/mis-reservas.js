/**
 * Mis reservas (cliente · spec 013 HU-80..HU-84): listado propio, nueva reserva con búsqueda de
 * espacios libres y cancelación. 409 espacio ocupado o capacidad (con sugerencias), cancelación
 * a menos de 2 h; 422 datos.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { misReservas, espacios } from '../../services/reservas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { confirmar, dialogoFormulario } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { formatear } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'reservas.propias', titulo: 'Mis reservas' });
const tabla = new TablaDatos(document.getElementById('tabla-mis-reservas'), { cargar: (q) => misReservas.listar(q), mensajeVacio: 'Aún no tiene reservas. Use «Nueva reserva».' });
const dialogoEl = document.getElementById('dialogo-reserva');
const form = dialogoEl.querySelector('form');
const resultado = dialogoEl.querySelector('[data-resultado-espacios]');
const botonBuscar = dialogoEl.querySelector('[data-buscar-espacios]');

const textoEspacio = (e) => `${e.nombre} · ${formatear(e.tipo, 'legible')} · hasta ${e.capacidad} personas${e.consumoMinimo ? ` · consumo mínimo ${formatear(e.consumoMinimo, 'moneda')}` : ''}`;
botonBuscar.addEventListener('click', async () => {
  const { fecha, horaInicio, horaFin, numeroPersonas, tipo } = form.elements;
  if (!fecha.value || !horaInicio.value) {
    resultado.textContent = 'Indique la fecha y la hora de llegada para buscar.';
    return;
  }
  ponerCargando(botonBuscar, true);
  try {
    const { datos } = await espacios.disponibles({ fecha: fecha.value, horaInicio: horaInicio.value, horaFin: horaFin.value, personas: numeroPersonas.value, tipo: tipo.value });
    llenarOpciones(form.elements.idEspacio, datos, { texto: textoEspacio });
    resultado.textContent = datos.length ? `${datos.length} espacio(s) libre(s). Elija uno.` : 'No hay espacios libres en ese horario. Pruebe otra hora o menos personas.';
  } catch (error) {
    resultado.textContent = error.mensajeUsuario;
  } finally {
    ponerCargando(botonBuscar, false);
  }
});

const dialogo = dialogoFormulario(dialogoEl, {
  crear: (datos) => misReservas.crear(datos),
  titulos: { crear: 'Nueva reserva' },
  notificar,
  preparar: (datos) => {
    const hoy = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD en hora local
    if (datos.fecha < hoy) throw Object.assign(new Error('La fecha ya pasó.'), { detalles: [{ campo: 'fecha', mensaje: 'Elija hoy o una fecha futura.' }] });
    return datos;
  },
  alGuardar: () => tabla.recargar()
});
document.querySelector('[data-nuevo]').addEventListener('click', async () => {
  await dialogo.nuevo({ numeroPersonas: 2, horaInicio: '22:00', horaFin: '02:00' });
  llenarOpciones(form.elements.idEspacio, []);
  resultado.textContent = '';
});
tabla.alAccion({
  cancelar: (r) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: `Cancelar la reserva ${r.codigo}`,
      mensaje: `${formatear(r.inicio, 'fechaHora')} · ${r.espacio?.nombre ?? ''}. Solo se puede cancelar hasta 2 horas antes.`,
      textoConfirmar: 'Cancelar reserva',
      peligro: true,
      accion: () => misReservas.cancelar(r.id),
      alTerminar: () => tabla.recargar()
    })
});
tabla.recargar();
