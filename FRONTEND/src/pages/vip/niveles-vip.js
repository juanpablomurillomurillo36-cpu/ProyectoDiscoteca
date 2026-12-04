/** Niveles VIP (spec 008 · HU-54). 409 al inactivar un nivel con VIP activos. */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { conectarCatalogo } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { nivelesVip } from '../../services/vip.service.js';

await montarPanel({ permiso: 'clientes_vip.ver' });
conectarCatalogo({
  tabla: document.getElementById('tabla-niveles'),
  dialogo: document.getElementById('dialogo-nivel'),
  servicio: nivelesVip,
  titulos: { crear: 'Nuevo nivel VIP', editar: 'Editar nivel VIP' },
  nombre: (n) => `el nivel «${n.nombre}»`,
  mensajeVacio: 'No hay niveles VIP.'
});
