/**
 * Alertas de stock (spec 005 · HU-32): GET /productos/alertas y configuración de avisos
 * (GET/PUT /configuracion/alertas-stock, 422 por cada correo inválido en correos[i]).
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { productos, alertasStock } from '../../services/productos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { ponerCargando } from '../../atoms/boton/boton.js';
import { rellenar } from '../../atoms/dato/dato.js';

await montarPanel({ permiso: 'productos.ver', titulo: 'Alertas de stock' });

new TablaDatos(document.getElementById('tabla-alertas'), {
  cargar: () => productos.alertas(),
  paginar: false,
  mensajeVacio: 'Ningún producto está bajo el mínimo. ¡Inventario al día!'
}).recargar();

const form = document.getElementById('form-config');
if (!form.hidden) {
  const cargarConfig = async () => {
    try {
      const { datos } = await alertasStock.obtener();
      rellenarFormulario(form, datos);
      rellenar(form, datos);
    } catch (error) {
      notificar(error.mensajeUsuario, 'error');
    }
  };
  conectarFormulario(form, { enviar: (d) => alertasStock.guardar(d), alExito: cargarConfig });
  const boton = form.querySelector('[data-enviar-resumen]');
  boton.addEventListener('click', async () => {
    ponerCargando(boton, true);
    try {
      const r = await alertasStock.enviarResumen();
      notificar(`${r.mensaje} (${r.datos?.productos ?? 0} productos).`);
      cargarConfig();
    } catch (error) {
      notificar(error.mensajeUsuario, 'error');
    } finally {
      ponerCargando(boton, false);
    }
  });
  cargarConfig();
}
