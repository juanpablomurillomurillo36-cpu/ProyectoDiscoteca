/** Plantilla pública: incluye cabecera y pie, y ajusta los enlaces según haya sesión. */
import { sesion } from '../../services/sesion.service.js';
import { incluirParciales } from '../parciales.js';
import { resolverIconos } from '../../atoms/icono/icono.js';
import { prepararCabeceraPublica } from '../../organisms/cabecera-publica/cabecera-publica.js';

export async function montarPublica() {
  await incluirParciales(document.body);
  prepararCabeceraPublica(document.querySelector('.organismo-cabecera-publica'), sesion.hayToken());
  resolverIconos(document);
}
