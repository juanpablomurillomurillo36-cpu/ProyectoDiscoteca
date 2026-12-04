/**
 * Vitrina Atomic Design (src/pages/vitrina/*.html).
 * Las muestras ya están escritas en el HTML; aquí solo se resuelven los íconos del sprite,
 * se conectan las pestañas de ejemplo y se pinta el QR de muestra en su <canvas>.
 * No llama a la API ni crea elementos.
 */
import { resolverIconos } from '../../atoms/icono/icono.js';
import { conectarPestanas } from '../../organisms/pestanas/pestanas.js';
import { pintarQr } from '../../atoms/codigo-qr/codigo-qr.js';

resolverIconos(document);
document.querySelectorAll('[data-pestanas]').forEach((raiz) => conectarPestanas(raiz));
document.querySelectorAll('canvas[data-qr-vitrina]').forEach((lienzo) => pintarQr(lienzo, lienzo.dataset.qrVitrina, 'Código QR de ejemplo'));
// Los formularios de muestra no se envían.
document.querySelectorAll('.vitrina__lienzo form:not([method="dialog"])').forEach((form) => form.addEventListener('submit', (e) => e.preventDefault()));
