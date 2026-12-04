/**
 * Organismo modal: abre y cierra <dialog> ya maquetados y ofrece una confirmación
 * reutilizable (con motivo opcional). Solo cambia textContent, value, hidden y clases de estado.
 */
import { mostrarErrorCampo, limpiarErrorCampo } from '../../molecules/campo-formulario/campo-formulario.js';
import { conectarFormulario as conectarFormularioInterno, rellenarFormulario as rellenarFormularioInterno } from '../formulario/formulario.js';

export function abrirModal(dialogo) {
  if (!dialogo.open) dialogo.showModal();
  dialogo.querySelector('[autofocus], input:not([type=hidden]), select, textarea')?.focus();
}

export function cerrarModal(dialogo) {
  if (dialogo.open) dialogo.close();
}

/** Conecta los botones [data-cerrar-modal] de todos los diálogos de la página. */
export function conectarModales(raiz = document) {
  raiz.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-cerrar-modal]');
    if (boton) cerrarModal(boton.closest('dialog'));
  });
}

/** Abre un diálogo al hacer clic en [data-abrir-modal="idDelDialogo"]. */
export function conectarAperturas(raiz = document, antesDeAbrir) {
  raiz.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-abrir-modal]');
    if (!boton) return;
    const dialogo = document.getElementById(boton.dataset.abrirModal);
    antesDeAbrir?.(dialogo, boton);
    abrirModal(dialogo);
  });
}

/**
 * Confirmación con el diálogo #modal-confirmacion (parcial modal.html).
 * @param {{ titulo:string, mensaje:string, textoConfirmar?:string, peligro?:boolean,
 *           pedirMotivo?:boolean, motivoObligatorio?:boolean, etiquetaMotivo?:string }} o
 * @returns {Promise<{ motivo: string } | null>} null si se cancela
 */
export function confirmar({ titulo, mensaje, textoConfirmar = 'Confirmar', peligro = false, pedirMotivo = false, motivoObligatorio = false, etiquetaMotivo = 'Motivo' }) {
  const dialogo = document.getElementById('modal-confirmacion');
  const formulario = dialogo.querySelector('form');
  const botonConfirmar = dialogo.querySelector('[data-confirmar]');
  const bloqueMotivo = dialogo.querySelector('[data-motivo]');
  const motivo = bloqueMotivo.querySelector('textarea');

  dialogo.querySelector('#modal-confirmacion-titulo').textContent = titulo;
  dialogo.querySelector('#modal-confirmacion-texto').textContent = mensaje;
  botonConfirmar.textContent = textoConfirmar;
  botonConfirmar.classList.toggle('atomo-boton--peligro', peligro);
  botonConfirmar.classList.toggle('atomo-boton--primario', !peligro);
  bloqueMotivo.hidden = !pedirMotivo;
  bloqueMotivo.querySelector('label').textContent = motivoObligatorio ? `${etiquetaMotivo} (obligatorio)` : etiquetaMotivo;
  motivo.value = '';
  const obligatorio = pedirMotivo && motivoObligatorio;
  motivo.setAttribute('aria-required', String(obligatorio));
  limpiarErrorCampo(motivo);

  return new Promise((resolver) => {
    const alEnviar = (evento) => {
      evento.preventDefault();
      if (obligatorio && motivo.value.trim() === '') {
        mostrarErrorCampo(motivo, 'Escriba el motivo para continuar.');
        motivo.focus();
        return;
      }
      terminar({ motivo: motivo.value.trim() });
    };
    const alCerrar = () => terminar(null);
    function terminar(resultado) {
      formulario.removeEventListener('submit', alEnviar);
      dialogo.removeEventListener('close', alCerrar);
      cerrarModal(dialogo);
      resolver(resultado);
    }
    formulario.addEventListener('submit', alEnviar);
    dialogo.addEventListener('close', alCerrar);
    abrirModal(dialogo);
    (pedirMotivo ? motivo : botonConfirmar).focus();
  });
}

/**
 * Diálogo con formulario para crear o editar un registro (mismo <dialog> para ambos).
 * Los controles con [data-solo-crear] se deshabilitan al editar (p. ej. nombre de usuario);
 * los de [data-solo-editar] se deshabilitan al crear. El título cambia con textContent.
 * @param {HTMLDialogElement} dialogo <dialog> que contiene un <form class="organismo-formulario">
 * @param {{ crear?: (datos) => Promise, actualizar?: (id, datos) => Promise, alGuardar?: (respuesta) => void,
 *           titulos?: { crear: string, editar: string }, preparar?: (datos, registro) => object,
 *           antesDeAbrir?: (registro|null, form) => void|Promise }} opciones
 */
export function dialogoFormulario(dialogo, { crear, actualizar, alGuardar, titulos = {}, preparar, antesDeAbrir, notificar }) {
  const form = dialogo.querySelector('form');
  const titulo = dialogo.querySelector('[data-titulo-dialogo]');
  let registroActual = null;

  conectarFormularioInterno(form, {
    enviar: (datos) => {
      const cuerpo = preparar ? preparar(datos, registroActual) : datos;
      return registroActual ? actualizar(registroActual.id, cuerpo) : crear(cuerpo);
    },
    mostrarExito: false,
    alExito: async (respuesta) => {
      cerrarModal(dialogo);
      notificar?.(respuesta?.mensaje || 'Cambios guardados.');
      await alGuardar?.(respuesta, registroActual);
    }
  });

  async function abrir(registro) {
    registroActual = registro;
    form.reset();
    form.querySelectorAll('[data-solo-crear]').forEach((c) => { c.disabled = Boolean(registro); });
    form.querySelectorAll('[data-solo-editar]').forEach((c) => { c.disabled = !registro; });
    if (titulo) titulo.textContent = registro ? titulos.editar ?? 'Editar' : titulos.crear ?? 'Registrar';
    await antesDeAbrir?.(registro, form);
    if (registro) rellenarFormularioInterno(form, registro);
    abrirModal(dialogo);
  }

  return { nuevo: (valores) => abrir(null).then(() => valores && rellenarFormularioInterno(form, valores)), editar: (registro) => abrir(registro), form };
}
