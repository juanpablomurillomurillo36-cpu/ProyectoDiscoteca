/**
 * Felicitación de cumpleaños (spec 018 · HU-128): GET/PUT /configuracion/cumpleanos y ejecución manual.
 * 422 hora, cupón o beneficio inválidos; 409 la plantilla no es de cumpleaños o está inactiva.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { cumpleanos, plantillas } from '../../services/notificaciones.service.js';
import { listarTodo } from '../../services/api.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'notificaciones.cumpleanos' });
const main = document.getElementById('contenido');
const form = document.getElementById('form-cumpleanos');
const opciones = await listarTodo(plantillas.listar, { tipo: 'cumpleanos', estado: 'activo' }).catch(() => []);
llenarOpciones(form.elements.idPlantilla, opciones);

const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: form,
  cargar: () => cumpleanos.obtener(),
  pintar: ({ datos }) => {
    rellenarFormulario(form, datos);
    rellenar(form, datos);
  }
});
conectarFormulario(form, { enviar: (d) => cumpleanos.guardar(d), alExito: ({ datos }) => rellenar(form, datos) });

const resultado = main.querySelector('[data-resultado-ejecucion]');
main.querySelector('[data-ejecutar]').addEventListener('click', () =>
  cambiarEstado({
    confirmar,
    notificar,
    titulo: 'Enviar las felicitaciones de hoy',
    mensaje: 'Se felicitará ahora a los clientes que cumplen años hoy (aunque ya se haya hecho el proceso del día).',
    textoConfirmar: 'Enviar',
    accion: () => cumpleanos.ejecutar(),
    alTerminar: (r) => {
      const d = r?.datos;
      if (!d) return mostrarAviso(resultado, 'info', 'No hubo nada que procesar.');
      mostrarAviso(
        resultado,
        d.fallidos ? 'advertencia' : 'exito',
        `${d.cumpleaneros} cumpleañero(s) el ${d.fecha}: ${d.enviadosTelegram} por Telegram, ${d.enviadosCorreo} por correo, ${d.fallidos} fallidos y ${d.omitidos} omitidos. ${d.sinFechaNacimiento} cliente(s) no tienen fecha de nacimiento.`
      );
      bloque.recargar();
    }
  })
);
bloque.recargar();
