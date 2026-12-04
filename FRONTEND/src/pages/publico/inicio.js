/**
 * Página pública de inicio: portada y cartelera de eventos temáticos (GET /cartelera, HU-107).
 * No requiere sesión.
 */
import { montarPublica } from '../../templates/plantilla-publica/plantilla-publica.js';
import { eventos } from '../../services/eventos.service.js';
import { pintarCartelera } from '../../organisms/cartelera/cartelera.js';
import { mostrarEstado, alReintentar } from '../../molecules/estado-carga/estado-carga.js';
import { leerFormulario } from '../../organisms/formulario/formulario.js';

await montarPublica();

const seccion = document.getElementById('cartelera');
const filtros = seccion.querySelector('[data-filtros]');
const estado = seccion.querySelector('.molecula-estado');

async function cargar() {
  mostrarEstado(estado, 'cargando');
  try {
    const { datos } = await eventos.cartelera(leerFormulario(filtros));
    pintarCartelera(seccion, datos ?? []);
  } catch (error) {
    mostrarEstado(estado, 'error', error.mensajeUsuario);
  }
}

filtros.addEventListener('change', cargar);
alReintentar(estado, cargar);
cargar();
