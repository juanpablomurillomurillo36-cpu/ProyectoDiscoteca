/**
 * Plantilla de autenticación: resuelve íconos y, si ya hay sesión, lleva al panel
 * (no tiene sentido ver el login con la sesión abierta).
 */
import { RUTAS } from '../../config.js';
import { sesion } from '../../services/sesion.service.js';
import { resolverIconos } from '../../atoms/icono/icono.js';

export function montarAutenticacion({ redirigirConSesion = true } = {}) {
  if (redirigirConSesion && sesion.hayToken()) {
    location.replace(RUTAS.inicioPanel);
    return false;
  }
  resolverIconos(document);
  return true;
}
