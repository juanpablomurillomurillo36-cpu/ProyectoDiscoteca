/** Categorías de clientes (spec 007 · HU-38..HU-41). 409 nombre duplicado o mismo estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { categoriasClientes } from '../../services/clientes.service.js';

await montarPanel({ permiso: 'categorias_clientes.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-categorias'),
  dialogo: document.getElementById('dialogo-categoria'),
  servicio: categoriasClientes,
  titulos: { crear: 'Nueva categoría', editar: 'Editar categoría' },
  nombre: (c) => `la categoría «${c.nombre}»`,
  mensajeVacio: 'No se encontraron categorías.',
  // DELETE /categorias-clientes/:id es la baja lógica (queda inactiva).
  inactivar: (id) => categoriasClientes.eliminar(id)
});
