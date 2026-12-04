/**
 * Baja de suscripción por enlace (spec 018 · HU-132, RNF-PRI-04): POST /suscripciones/baja (pública)
 * con el token firmado del correo. Se pide confirmar para que los antivirus que abren enlaces no den de baja.
 * 422 token inválido o vencido.
 */
import { montarPublica } from '../../templates/plantilla-publica/plantilla-publica.js';
import { suscripciones } from '../../services/notificaciones.service.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';
import { textoLegible } from '../../atoms/insignia/insignia.js';

await montarPublica();
const token = parametroUrl('token');
const pendiente = document.querySelector('[data-pendiente]');
const aviso = pendiente.querySelector('.molecula-aviso');
const boton = pendiente.querySelector('[data-confirmar-baja]');
if (!token) {
  mostrarAviso(aviso, 'error', 'El enlace no es válido: falta el código. Use el enlace completo del mensaje.');
  boton.disabled = true;
}
boton.addEventListener('click', async () => {
  ponerCargando(boton, true);
  try {
    const { datos } = await suscripciones.darDeBaja({ token });
    pendiente.hidden = true;
    mostrarAviso(document.querySelector('[data-listo]'), 'exito', `Listo: ya no recibirá mensajes de ${textoLegible(datos?.tipo).toLowerCase()}.`);
  } catch (error) {
    mostrarAviso(aviso, 'error', error.mensajeUsuario);
  } finally {
    ponerCargando(boton, false);
  }
});
