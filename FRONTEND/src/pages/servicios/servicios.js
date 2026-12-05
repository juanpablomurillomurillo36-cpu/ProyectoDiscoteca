/** Servicios (spec 010 · HU-62..HU-65): catálogo con búsqueda, filtros, edición y estado. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { servicios } from '../../services/servicios.service.js';

await montarPanel({ permiso: 'servicios.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-servicios'),
  dialogo: document.getElementById('dialogo-servicio'),
  servicio: servicios,
  titulos: { crear: 'Nuevo servicio', editar: 'Editar servicio' },
  nombre: (s) => `el servicio «${s.nombre}»`,
  mensajeVacio: 'No se encontraron servicios.',
  // Edición parcial (HU-64): solo viajan los campos que cambiaron, por PATCH /servicios/:id.
  preparar: (datos, original) => (original ? soloCambios(datos, original) : datos),
  actualizar: (id, cambios) =>
    Object.keys(cambios).length ? servicios.actualizarParcial(id, cambios) : Promise.resolve({ mensaje: 'No hubo cambios para guardar.' })
});

/** Campos del formulario cuyo valor difiere del registro cargado. */
function soloCambios(datos, original) {
  return Object.fromEntries(Object.entries(datos).filter(([campo, valor]) => String(valor ?? '') !== String(original[campo] ?? '')));
}
