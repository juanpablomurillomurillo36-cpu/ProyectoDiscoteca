/**
 * Mi perfil (cliente · spec 007 HU-48, 009 HU-59, 018 HU-132b): datos de contacto editables, QR de
 * ingreso dibujado en el lienzo, últimos ingresos y vínculo con Telegram. 422 correo o teléfono inválidos.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { miPerfil } from '../../services/clientes.service.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { conectarUbicacion, fijarUbicacion } from '../../organisms/campos-cliente/campos-cliente.js';
import { conectarVinculoTelegram } from '../../organisms/vinculo-telegram/vinculo-telegram.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { pintarQr } from '../../atoms/codigo-qr/codigo-qr.js';

await montarPanel({ permiso: 'clientes.perfil', titulo: 'Mi perfil' });
const main = document.getElementById('contenido');
const form = document.getElementById('form-perfil');
const ubicacionLista = conectarUbicacion(form);

function pintar(datos) {
  rellenar(main, datos);
  pintarListas(main, datos);
  rellenarFormulario(form, datos);
  // Departamento y municipio de la DIVIPOLA: se cargan las opciones y se deja elegido el suyo.
  ubicacionLista.then(() => fijarUbicacion(form, datos.codigoMunicipio)).catch(() => {});
  if (datos.qr?.token) pintarQr(main.querySelector('[data-qr]'), datos.qr.token, `Código QR de ingreso de ${datos.nombreCompleto}`);
}
const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  // Perfil (GET /clientes/me) y QR vigente (GET /clientes/me/qr; 404 = aún no tiene).
  cargar: () =>
    Promise.all([
      miPerfil.obtener(),
      miPerfil.qr().then((r) => r.datos.qr, (error) => (error.estado === 404 ? null : Promise.reject(error)))
    ]).then(([perfil, qr]) => ({ ...perfil, datos: { ...perfil.datos, qr } })),
  pintar: ({ datos }) => pintar(datos)
});
conectarFormulario(form, { enviar: (datos) => miPerfil.actualizar(datos), alExito: () => bloque.recargar() });
await bloque.recargar();
conectarVinculoTelegram(main.querySelector('.organismo-vinculo')).cargar();
