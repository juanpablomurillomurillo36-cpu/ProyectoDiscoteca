/**
 * Control de ingreso (spec 009 · HU-55, HU-57, HU-58, HU-61). Pantalla del personal de puerta:
 * ocupación de la noche, lectura de QR (GET /qr/:token/cliente; 404 «Código QR no válido»),
 * búsqueda por documento, entrada (POST /ingresos; 409 «Denegado: motivo»), salida y registro rápido.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { ingresos, codigosQr } from '../../services/entradas.service.js';
import { clientes } from '../../services/clientes.service.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { pintarFilas } from '../../organisms/tabla-datos/tabla-datos.js';
import { cerrarModal, conectarAperturas } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { modoCampos, validarCliente } from '../../organisms/campos-cliente/campos-cliente.js';
import { mostrarAviso, ocultarAviso } from '../../molecules/aviso/aviso.js';
import { bloquearGrupo } from '../../molecules/grupo-botones/grupo-botones.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'ingresos.registrar' });

const ocupacion = document.getElementById('ocupacion');
const ficha = document.getElementById('ficha-cliente');
const resultado = ficha.querySelector('[data-resultado]');
const formQr = document.getElementById('form-qr');
const puerta = document.getElementById('qr-puerta');
let identificacion = null; // { token }, { idCliente } o { idPersona } (registro rápido)

async function cargarOcupacion(datos) {
  try {
    rellenar(ocupacion, datos ?? (await ingresos.ocupacion()).datos);
  } catch (error) {
    notificar(error.mensajeUsuario, 'error');
  }
}

function mostrarFicha(cliente, id) {
  identificacion = id;
  rellenar(ficha, cliente);
  ocultarAviso(resultado);
  ficha.hidden = false;
  ficha.querySelector('[data-registrar="entrada"]').focus();
}

function limpiarFicha() {
  identificacion = null;
  ficha.hidden = true;
  formQr.reset();
  formQr.elements.token.focus();
}

// --- QR
conectarFormulario(formQr, {
  mostrarExito: false,
  enviar: (d) => codigosQr.clienteDeToken(d.token),
  alExito: ({ datos }, d) => mostrarFicha(datos.cliente, { token: d.token })
});

// --- búsqueda por documento (requiere clientes.ver)
const formDoc = document.getElementById('form-documento');
const listaDoc = formDoc.querySelector('[data-lista]');
let encontrados = [];
conectarFormulario(formDoc, {
  mostrarExito: false,
  enviar: (d) => clientes.listar({ q: d.q, limit: 5 }),
  alExito: ({ datos }) => {
    encontrados = datos;
    pintarFilas(listaDoc, datos);
    listaDoc.hidden = datos.length === 0;
    if (!datos.length) mostrarAviso(formDoc.querySelector('.molecula-aviso'), 'info', 'No se encontró ningún cliente. Use «Registro rápido».');
  }
});
listaDoc.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-elegir-cliente]');
  if (!boton) return;
  const c = encontrados.find((x) => String(x.id) === boton.value);
  const edad = Math.floor((Date.now() - new Date(`${c.fechaNacimiento}T00:00:00`)) / 31557600000);
  mostrarFicha({ ...c, edad, mayorDeEdad: edad >= 18, nivelVip: null }, { idCliente: c.id });
});

// --- entrada / salida
const grupo = ficha.querySelector('.molecula-grupo-botones');
ficha.addEventListener('click', async (evento) => {
  if (evento.target.closest('[data-limpiar-ficha]')) return limpiarFicha();
  const boton = evento.target.closest('[data-registrar]');
  if (!boton || !identificacion) return;
  bloquearGrupo(grupo, true);
  try {
    const cuerpo = { ...identificacion, puerta: puerta.value };
    const r = boton.dataset.registrar === 'entrada' ? await ingresos.registrar({ ...cuerpo, tipoDispositivo: 'escritorio' }) : await ingresos.salida(cuerpo);
    const prioritario = r.datos?.vip?.prioritario ? ' · Acceso prioritario VIP' : '';
    mostrarAviso(resultado, 'exito', `${r.mensaje}${r.datos?.duplicado ? ' (lectura repetida)' : ''}${prioritario}`);
    cargarOcupacion(r.datos?.ocupacion);
  } catch (error) {
    const motivo = (error.detalles ?? []).map((d) => d.mensaje).join(' ');
    mostrarAviso(resultado, 'error', `${error.mensajeUsuario}${motivo ? ` ${motivo}` : ''}`);
  } finally {
    bloquearGrupo(grupo, false);
  }
});

// --- registro rápido
const dialogo = document.getElementById('dialogo-registro-rapido');
const formRapido = dialogo.querySelector('form');
modoCampos(formRapido, { soloBasicos: true });
conectarAperturas(document, () => formRapido.reset());
conectarFormulario(formRapido, {
  mostrarExito: false,
  validar: (d) => validarCliente(d),
  enviar: (d) => ingresos.registroRapido({ ...d, puerta: puerta.value, tipoDispositivo: 'escritorio' }),
  alExito: ({ datos, mensaje }) => {
    cerrarModal(dialogo);
    if (datos.existente) {
      // El documento es de un cliente: se muestra su ficha para registrar su ingreso.
      notificar(mensaje || 'El cliente ya estaba registrado.');
      const c = datos.cliente;
      mostrarFicha({ ...c, edad: null, mayorDeEdad: true, nivelVip: null }, { idCliente: c.id });
      return;
    }
    // 2026-12-05: persona sin cuenta; la entrada ya quedó registrada.
    const p = datos.persona;
    mostrarFicha({ ...p, estado: 'activo', esVip: false, nivelVip: null }, { idPersona: p.id });
    mostrarAviso(resultado, 'exito', `${mensaje} Si luego crea su cuenta con este documento, este ingreso pasará a ella.`);
    cargarOcupacion(datos.ocupacion);
  }
});

document.querySelector('[data-actualizar-ocupacion]').addEventListener('click', () => cargarOcupacion());
cargarOcupacion();
