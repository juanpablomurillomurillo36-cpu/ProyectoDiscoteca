/** Mis notificaciones (cliente · spec 018 HU-132, HU-132b): suscripciones por tipo y vínculo con Telegram. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { suscripciones } from '../../services/notificaciones.service.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { conectarVinculoTelegram } from '../../organisms/vinculo-telegram/vinculo-telegram.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'clientes.perfil', titulo: 'Mis notificaciones' });
const form = document.getElementById('form-suscripciones');
const pintar = (datos) => {
  rellenarFormulario(form, datos);
  rellenar(form, datos);
};
bloqueDeDatos({
  estado: estadoDe(form.parentElement),
  contenido: form,
  cargar: () => suscripciones.mias(),
  pintar: ({ datos }) => pintar(datos)
}).recargar();
conectarFormulario(form, { enviar: (datos) => suscripciones.guardar(datos), alExito: ({ datos }) => datos && pintar(datos) });
conectarVinculoTelegram(document.querySelector('.organismo-vinculo')).cargar();
