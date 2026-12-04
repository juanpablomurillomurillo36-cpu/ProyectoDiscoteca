/**
 * Organismo vínculo con Telegram (spec 018 HU-132b, 021): estado del vínculo propio,
 * enlace de vinculación (503 si el bot no está configurado) y desvinculación.
 */
import { telegram } from '../../services/telegram.service.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';
import { confirmar } from '../modal/modal.js';
import { notificar } from '../notificacion/notificacion.js';

export function conectarVinculoTelegram(raiz) {
  const estado = raiz.querySelector('.molecula-estado');
  const contenido = raiz.querySelector('[data-vinculo-contenido]');
  const avisoEnlace = raiz.querySelector('[data-enlace-generado]');

  async function cargar() {
    mostrarEstado(estado, 'cargando');
    contenido.hidden = true;
    try {
      const { datos } = await telegram.miVinculo();
      rellenar(raiz, datos);
      if (datos.vinculado) avisoEnlace.hidden = true;
      contenido.hidden = false;
      mostrarEstado(estado, 'listo');
    } catch (error) {
      mostrarEstado(estado, 'error', error.mensajeUsuario);
    }
  }

  raiz.querySelector('[data-generar-enlace]').addEventListener('click', async (evento) => {
    const boton = evento.currentTarget;
    ponerCargando(boton, true);
    try {
      const { datos } = await telegram.generarMiEnlace();
      rellenar(avisoEnlace, datos);
      raiz.querySelector('[data-href-enlace]').href = datos.enlace;
      avisoEnlace.hidden = false;
    } catch (error) {
      notificar(error.mensajeUsuario, 'error');
    } finally {
      ponerCargando(boton, false);
    }
  });

  raiz.querySelector('[data-actualizar-vinculo]').addEventListener('click', cargar);

  raiz.querySelector('[data-desvincular]').addEventListener('click', async () => {
    const ok = await confirmar({ titulo: 'Desvincular Telegram', mensaje: 'Dejará de recibir notificaciones por Telegram en esta cuenta.', textoConfirmar: 'Desvincular', peligro: true });
    if (!ok) return;
    try {
      const r = await telegram.desvincularme();
      notificar(r.mensaje || 'Cuenta desvinculada.');
      cargar();
    } catch (error) {
      notificar(error.mensajeUsuario, 'error');
    }
  });

  alReintentar(estado, cargar);
  return { cargar };
}
