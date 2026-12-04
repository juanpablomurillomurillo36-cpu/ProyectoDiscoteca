/**
 * Registrar o editar una compra (spec 006 · HU-33, HU-35). Líneas de productos con el
 * organismo lista-lineas. ?id= edita; ?proveedor= / ?producto= precargan. Errores: 422
 * (sin productos, fecha futura, repetidos → productos[i].campo), 409 proveedor no activo o no editable.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { estadoDe } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { compras } from '../../services/compras.service.js';
import { proveedores } from '../../services/proveedores.service.js';
import { productos } from '../../services/productos.service.js';
import { listarTodo } from '../../services/api.js';
import { ListaLineas } from '../../organisms/lista-lineas/lista-lineas.js';
import { conectarFormulario, rellenarFormulario } from '../../organisms/formulario/formulario.js';
import { mostrarEstado } from '../../molecules/estado-carga/estado-carga.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { ponerTitulo } from '../../atoms/titulo/titulo.js';
import { parametroUrl } from '../../atoms/enlace/enlace.js';

const id = parametroUrl('id');
await montarPanel({ permiso: id ? 'compras.editar' : 'compras.crear', titulo: id ? 'Editar compra' : 'Nueva compra' });

const main = document.getElementById('contenido');
const estado = estadoDe(main);
const form = document.getElementById('form-compra');
const hoy = new Date().toLocaleDateString('en-CA');
const lineas = new ListaLineas(form.querySelector('[data-lineas-raiz]'), {
  campoPrecio: 'costoUnitario',
  textoOpcion: (p) => `${p.codigo} · ${p.nombre} (existencia ${p.existencia})`,
  precioDe: (p) => p.costoPromedio || null
});

try {
  mostrarEstado(estado, 'cargando');
  const [listaProveedores, listaProductos, compra] = await Promise.all([
    listarTodo(proveedores.listar, { estado: 'activo' }),
    listarTodo(productos.listar, {}),
    id ? compras.obtener(id).then((r) => r.datos) : null
  ]);
  llenarOpciones(form.elements.idProveedor, listaProveedores, { texto: 'razonSocial' });
  lineas.fijarProductos(listaProductos.filter((p) => p.estado !== 'inactivo'));
  if (compra) {
    if (!compra.editable) throw new Error(`La compra ${compra.numero} está ${compra.estado} y ya no se puede editar.`);
    document.querySelectorAll('[data-titulo-formulario]').forEach((t) => { t.textContent = `Editar compra ${compra.numero}`; });
    ponerTitulo(null, `Editar compra ${compra.numero}`);
    rellenarFormulario(form, compra);
    compra.productos.forEach((p) => lineas.agregar({ idProducto: p.idProducto, cantidad: p.cantidad, costoUnitario: p.costoUnitario }));
  } else {
    form.elements.fechaCompra.value = hoy;
    const proveedor = parametroUrl('proveedor');
    if (proveedor) form.elements.idProveedor.value = proveedor;
    lineas.agregar(parametroUrl('producto') ? { idProducto: parametroUrl('producto') } : {});
  }
  form.hidden = false;
  mostrarEstado(estado, 'listo');
} catch (error) {
  mostrarEstado(estado, 'error', error.mensajeUsuario ?? error.message);
}

conectarFormulario(form, {
  validar: (datos) => (datos.fechaCompra > hoy ? 'La fecha de compra no puede ser futura.' : lineas.validar() ? null : 'Revise los productos de la compra.'),
  enviar: (datos) => {
    const cuerpo = { ...datos, productos: lineas.leer() };
    return id ? compras.actualizar(id, cuerpo) : compras.crear(cuerpo);
  },
  mostrarExito: false,
  alExito: (r) => location.assign(`compra-detalle.html?id=${r.datos.id}&guardada=1`)
});
