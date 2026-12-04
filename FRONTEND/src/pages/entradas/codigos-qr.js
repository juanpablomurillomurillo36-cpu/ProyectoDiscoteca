/** Códigos QR (spec 009 · HU-56): listado e inactivación (409 si ya está inactivo). */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { codigosQr } from '../../services/entradas.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'qr.gestionar' });
const tabla = new TablaDatos(document.getElementById('tabla-qr'), { cargar: (q) => codigosQr.listar(q), mensajeVacio: 'No se encontraron códigos QR.' });
tabla.alAccion({
  inactivar: (qr) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: 'Inactivar código QR',
      mensaje: `El QR de ${qr.cliente?.nombreCompleto ?? 'este cliente'} dejará de permitir el ingreso. No se puede reactivar; genere uno nuevo desde la ficha.`,
      textoConfirmar: 'Inactivar',
      peligro: true,
      accion: () => codigosQr.cambiarEstado(qr.id, { estado: 'inactivo' }),
      alTerminar: () => tabla.recargar()
    })
});
tabla.recargar();
