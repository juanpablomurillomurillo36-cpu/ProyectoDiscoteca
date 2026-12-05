/**
 * Crear o editar una reserva (spec 013 · HU-82, HU-84). ?id= edita; ?cliente= precarga.
 * Busca espacios libres (GET /espacios/disponibles). 409 ocupado/capacidad trae sugerencias
 * en error.detalles; 422 hora pasada. Servicios con el organismo lista-lineas.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { reservas, espacios } from '../../services/reservas.service.js';
import { clientes } from '../../services/clientes.service.js';
import { servicios } from '../../services/servicios.service.js';
import { listarTodo } from '../../services/api.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarEstado } from '../../molecules/estado-carga/estado-carga.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { formatear } from '../../atoms/dato/dato.js';
import { ponerTitulo } from '../../atoms/titulo/titulo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

const id = parametroUrl('id');
await montarPanel({ permiso: id ? 'reservas.editar' : 'reservas.crear', titulo: id ? 'Editar reserva' : 'Nueva reserva' });

const main = document.getElementById('contenido');
const estado = estadoDe(main);
const form = document.getElementById('form-reserva');
const resultado = form.querySelector('[data-resultado-espacios]');
const botonBuscar = form.querySelector('[data-buscar-espacios]');
const hoy = new Date().toLocaleDateString('en-CA');
let reservaActual = null;

const lineas = new ListaLineas(form.querySelector('[data-lineas-raiz]'), {
  campoId: 'idServicio',
  nombre: 'servicio',
  textoOpcion: (s) => `${s.nombre} · ${formatear(s.precio, 'moneda')}`,
  precioDe: (s) => Number(s.precio)
});

const textoEspacio = (e) => `${e.nombre} · ${formatear(e.tipo, 'legible')} · capacidad ${e.capacidad} · consumo mínimo ${formatear(e.consumoMinimo ?? 0, 'moneda')} · reserva ${formatear(e.precioReserva ?? 0, 'moneda')}`;

/** HU-82: espacios libres para la fecha, horario y personas del formulario. */
async function buscarEspacios() {
  const { fecha, horaInicio, horaFin, numeroPersonas, tipo } = form.elements;
  if (!fecha.value || !horaInicio.value) {
    resultado.textContent = 'Indique la fecha y la hora de inicio para buscar.';
    return;
  }
  ponerCargando(botonBuscar, true);
  try {
    const { datos } = await espacios.disponibles({ fecha: fecha.value, horaInicio: horaInicio.value, horaFin: horaFin.value, personas: numeroPersonas.value, tipo: tipo.value });
    // Al editar, el espacio actual sigue siendo elegible aunque la propia reserva lo ocupe.
    const lista = reservaActual && !datos.some((e) => e.id === reservaActual.espacio.id) ? [{ ...reservaActual.espacio, capacidad: '—' }, ...datos] : datos;
    llenarOpciones(form.elements.idEspacio, lista, { texto: textoEspacio, seleccionado: form.elements.idEspacio.value });
    resultado.textContent = datos.length ? `${datos.length} espacio(s) libre(s) esa noche.` : 'No hay espacios libres esa noche. Pruebe otra fecha o menos personas.';
  } catch (error) {
    resultado.textContent = error.mensajeUsuario;
  } finally {
    ponerCargando(botonBuscar, false);
  }
}
botonBuscar.addEventListener('click', buscarEspacios);
// 2026-12-05: se buscan solos al cambiar fecha, horario, personas o tipo.
for (const nombre of ['fecha', 'horaInicio', 'horaFin', 'numeroPersonas', 'tipo']) form.elements[nombre]?.addEventListener('change', buscarEspacios);

try {
  mostrarEstado(estado, 'cargando');
  const [listaClientes, listaServicios, reserva] = await Promise.all([
    listarTodo(clientes.listar, { estado: 'activo' }),
    servicios.listar({ estado: 'activo', limit: 100, sort: 'nombre' }).then((r) => r.datos),
    id ? reservas.obtener(id).then((r) => r.datos) : null
  ]);
  llenarOpciones(form.elements.idCliente, listaClientes, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` });
  lineas.fijarProductos(listaServicios);
  if (reserva) {
    if (!['pendiente', 'confirmada'].includes(reserva.estado)) throw new Error(`La reserva ${reserva.codigo} está ${reserva.estado} y ya no se puede editar.`);
    reservaActual = reserva;
    document.querySelectorAll('[data-titulo-formulario]').forEach((t) => { t.textContent = `Editar reserva ${reserva.codigo}`; });
    ponerTitulo(null, `Editar reserva ${reserva.codigo}`);
    llenarOpciones(form.elements.idEspacio, [reserva.espacio], { texto: (e) => `${e.nombre} (actual)` });
    rellenarFormulario(form, { ...reserva, horaInicio: reserva.inicio.slice(11, 16), horaFin: reserva.fin.slice(11, 16) });
    form.elements.tipo.value = reserva.tipo;
    reserva.servicios.forEach((s) => lineas.agregar({ idServicio: s.idServicio, cantidad: s.cantidad }));
  } else {
    form.elements.fecha.value = hoy;
    if (parametroUrl('cliente')) form.elements.idCliente.value = parametroUrl('cliente');
  }
  form.hidden = false;
  mostrarEstado(estado, 'listo');
} catch (error) {
  mostrarEstado(estado, 'error', error.mensajeUsuario ?? error.message);
}

conectarFormulario(form, {
  validar: (datos) => (!id && datos.fecha < hoy ? 'La fecha de la reserva no puede ser pasada.' : lineas.validar({ minimo: 0 }) ? null : 'Revise los servicios adicionales.'),
  enviar: (datos) => {
    const cuerpo = { ...datos, horaFin: datos.horaFin || undefined, servicios: lineas.leer().map(({ idServicio, cantidad }) => ({ idServicio, cantidad })) };
    return id ? reservas.actualizar(id, cuerpo) : reservas.crear(cuerpo);
  },
  mostrarExito: false,
  alExito: (r) => location.assign(`reserva-detalle.html?id=${r.datos.id}&guardada=1`)
});
