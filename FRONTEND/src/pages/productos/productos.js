/**
 * Productos (spec 005 · HU-25, HU-27, HU-30). Semáforo de existencias (nivel), registro y
 * edición en diálogo, activar/inactivar. 409 código duplicado; 422 mínimo ≥ máximo.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { productos } from '../../services/productos.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';

await montarPanel({ permiso: 'productos.ver' });

const tabla = new TablaDatos(document.getElementById('tabla-productos'), {
  cargar: (query) => productos.listar(query),
  mensajeVacio: 'No se encontraron productos.'
});

const dialogo = dialogoFormulario(document.getElementById('dialogo-producto'), {
  crear: (datos) => productos.crear(datos),
  actualizar: (id, datos) => productos.actualizar(id, datos),
  titulos: { crear: 'Nuevo producto', editar: 'Editar producto' },
  notificar,
  alGuardar: () => tabla.recargar(),
  preparar: (datos) => {
    if (datos.stockMinimo !== undefined && datos.stockMaximo !== undefined && datos.stockMinimo >= datos.stockMaximo) {
      // La API también lo valida (422); aquí se evita el viaje.
      throw Object.assign(new Error('El stock mínimo debe ser menor que el stock máximo.'), { detalles: [{ campo: 'stockMinimo', mensaje: 'Debe ser menor que el stock máximo.' }] });
    }
    return datos;
  }
});

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());
tabla.alAccion({
  editar: (p) => dialogo.editar(p),
  estado: (p) => {
    const nuevo = p.estado === 'inactivo' ? 'activo' : 'inactivo';
    return cambiarEstado({
      confirmar,
      notificar,
      titulo: nuevo === 'inactivo' ? 'Inactivar producto' : 'Activar producto',
      mensaje: nuevo === 'inactivo' ? `«${p.nombre}» no se podrá vender ni pedir.` : `«${p.nombre}» volverá a estar disponible.`,
      textoConfirmar: nuevo === 'inactivo' ? 'Inactivar' : 'Activar',
      peligro: nuevo === 'inactivo',
      accion: () => productos.cambiarEstado(p.id, { estado: nuevo }),
      alTerminar: () => tabla.recargar()
    });
  }
});
tabla.recargar();
