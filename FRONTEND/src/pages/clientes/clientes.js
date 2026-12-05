/**
 * Clientes (spec 007 · HU-42..HU-45). Campos del organismo campos-cliente, categoría,
 * autorización de datos (obligatoria al crear). 422 menor de edad / sin autorización;
 * 409 documento o correo duplicado.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { clientes, categoriasClientes } from '../../services/clientes.service.js';
import { TablaDatos } from '../../organisms/tabla-datos/tabla-datos.js';
import { dialogoFormulario, confirmar } from '../../organisms/modal/modal.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { validarCliente } from '../../organisms/campos-cliente/campos-cliente.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

await montarPanel({ permiso: 'clientes.ver' });

const raiz = document.getElementById('tabla-clientes');
const tabla = new TablaDatos(raiz, { cargar: (query) => clientes.listar(query), mensajeVacio: 'No se encontraron clientes.' });
if (parametroUrl('categoria')) {
  // Filtro que llega desde Categorías; deja de aplicar en cuanto se cambian los filtros.
  tabla.fijarFiltros({ categoria: parametroUrl('categoria') });
  tabla.filtros.addEventListener('change', () => tabla.fijarFiltros({}), { capture: true });
}

categoriasClientes
  .listar({ limit: 100 })
  .then(({ datos }) => {
    llenarOpciones(raiz.querySelector('[name="categoria"]'), datos, { seleccionado: parametroUrl('categoria') });
    llenarOpciones(document.getElementById('cli-idCategoria'), datos.filter((c) => c.estado === 'activo'));
  })
  .catch(() => {});

const dialogo = dialogoFormulario(document.getElementById('dialogo-cliente'), {
  crear: (datos) => clientes.crear(datos),
  actualizar: (id, datos) => clientes.actualizar(id, datos),
  titulos: { crear: 'Nuevo cliente', editar: 'Editar cliente' },
  notificar,
  alGuardar: () => tabla.recargar(),
  preparar: (datos) => {
    const problema = validarCliente(datos);
    if (problema) throw Object.assign(new Error(problema), { detalles: [{ campo: 'fechaNacimiento', mensaje: problema }] });
    return datos;
  }
});

document.querySelector('[data-nuevo]').addEventListener('click', () => dialogo.nuevo());
tabla.alAccion({
  editar: (c) => dialogo.editar(c),
  estado: (c) =>
    cambiarEstado({
      confirmar,
      notificar,
      titulo: c.estado === 'activo' ? 'Inactivar cliente' : 'Activar cliente',
      mensaje: c.estado === 'activo' ? `${c.nombreCompleto} no podrá ingresar ni reservar mientras esté inactivo.` : `${c.nombreCompleto} volverá a estar activo.`,
      textoConfirmar: c.estado === 'activo' ? 'Inactivar' : 'Activar',
      peligro: c.estado === 'activo',
      // Inactivar es la baja lógica DELETE /clientes/:id; activar usa PATCH /estado.
      accion: () =>
        c.estado === 'activo'
          ? clientes.eliminar(c.id).then(() => ({ mensaje: `${c.nombreCompleto} quedó inactivo.` }))
          : clientes.cambiarEstado(c.id, { estado: 'activo' }),
      alTerminar: () => tabla.recargar()
    })
});
tabla.recargar();
