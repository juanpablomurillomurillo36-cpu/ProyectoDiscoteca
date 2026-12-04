/** Mi cuenta (personal): datos de la sesión (GET /auth/sesion), permisos y vínculo con Telegram. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { pintarFilas } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarVinculoTelegram } from '../../organisms/vinculo-telegram/vinculo-telegram.js';
import { rellenar } from '../../atoms/dato/dato.js';

const usuario = await montarPanel({ titulo: 'Mi cuenta' });
rellenar(document.getElementById('mi-sesion'), usuario);
pintarFilas(document.querySelector('ul[data-lista]'), [...(usuario.permisos ?? [])].sort().map((nombre) => ({ nombre })));
conectarVinculoTelegram(document.querySelector('.organismo-vinculo')).cargar();
