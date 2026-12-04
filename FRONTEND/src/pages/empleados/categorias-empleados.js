/** Categorías de clientes (spec 011 · HU-67..HU-70). 409 nombre duplicado, mismo estado o con empleados activos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { categoriasEmpleados } from '../../services/empleados.service.js';

await montarPanel({ permiso: 'categorias_empleados.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-categorias'),
  dialogo: document.getElementById('dialogo-categoria'),
  servicio: categoriasEmpleados,
  titulos: { crear: 'Nueva categoría', editar: 'Editar categoría' },
  nombre: (c) => `la categoría «${c.nombre}»`,
  mensajeVacio: 'No se encontraron categorías de empleados.'
});
