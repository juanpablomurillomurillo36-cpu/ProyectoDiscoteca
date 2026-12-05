/** Mi cuenta (personal): datos de la sesión (GET /auth/sesion) y vínculo con Telegram. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarVinculoTelegram } from '../../organisms/vinculo-telegram/vinculo-telegram.js';
import { rellenar } from '../../atoms/dato/dato.js';

const usuario = await montarPanel({ titulo: 'Mi cuenta' });
rellenar(document.getElementById('mi-sesion'), usuario);
conectarVinculoTelegram(document.querySelector('.organismo-vinculo')).cargar();
