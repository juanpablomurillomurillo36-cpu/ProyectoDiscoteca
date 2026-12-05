/**
 * Detalle de lista (spec 018 · HU-131): miembros con el motivo por el que no recibirían, agregar o
 * quitar miembros manuales (422 cliente inexistente), importar por documento y exportar en CSV.
 */
import { montarPanel } from '../../templates/plantilla-panel/plantilla-panel.js';
import { bloqueDeDatos, estadoDe, pintarListas, cambiarEstado } from '../../templates/plantilla-contenido/plantilla-contenido.js';
import { listas } from '../../services/notificaciones.service.js';
import { clientes } from '../../services/clientes.service.js';
import { sesion } from '../../services/sesion.service.js';
import { listarTodo } from '../../services/api.js';
import { confirmar } from '../../organisms/modal/modal.js';
import { conectarFormulario } from '../../organisms/formulario/formulario.js';
import { notificar } from '../../organisms/notificacion/notificacion.js';
import { mostrarAviso } from '../../molecules/aviso/aviso.js';
import { llenarOpciones } from '../../atoms/campo/campo.js';
import { rellenar } from '../../atoms/dato/dato.js';
import { parametroUrl, descargarTexto, aCsv } from '../../atoms/enlace/enlace.js';
import { cargarCatalogosCriterios, cargarMunicipios, describirCriterios } from './criterios-lista.js';

await montarPanel({ permiso: 'notificaciones.listas', titulo: 'Detalle de lista' });
const id = parametroUrl('id');
const main = document.getElementById('contenido');
const catalogos = await cargarCatalogosCriterios();
let lista = null;

const canales = (m) => [m.telegram && 'Telegram', m.correo && 'Correo'].filter(Boolean).join(' · ') || 'Ninguno';
const bloque = bloqueDeDatos({
  estado: estadoDe(main),
  contenido: main.querySelector('[data-contenido]'),
  cargar: async () => {
    const respuesta = await listas.obtener(id);
    await cargarMunicipios(catalogos, [respuesta.datos?.criterios]);
    return respuesta;
  },
  pintar: ({ datos }) => {
    lista = { ...datos, criteriosTexto: describirCriterios(datos.criterios, catalogos, datos.automatica), miembros: datos.miembros.map((m) => ({ ...m, canales: canales(m) })) };
    rellenar(main, lista);
    pintarListas(main, lista);
  }
});

if (sesion.tienePermiso('clientes.ver')) {
  listarTodo(clientes.listar, { estado: 'activo' })
    .then((todos) => llenarOpciones(document.getElementById('ld-cliente'), todos, { texto: (c) => `${c.nombreCompleto} · ${c.numeroDocumento}` }))
    .catch(() => {});
}

conectarFormulario(document.getElementById('form-agregar'), {
  enviar: ({ idCliente }) => listas.miembros(id, { agregar: [idCliente] }),
  limpiarAlExito: true,
  mostrarExito: false,
  alExito: (r) => {
    notificar(r.mensaje);
    bloque.recargar();
  }
});

const resultado = main.querySelector('[data-resultado-importacion]');
conectarFormulario(document.getElementById('form-importar'), {
  enviar: ({ documentos }) => listas.importar(id, documentos),
  limpiarAlExito: true,
  mostrarExito: false,
  alExito: (r) => {
    const d = r.datos ?? {};
    const faltan = d.noEncontrados?.length ? ` No se encontraron: ${d.noEncontrados.map((n) => n.documento ?? `#${n.id}`).join(', ')}.` : '';
    mostrarAviso(resultado, d.noEncontrados?.length ? 'advertencia' : 'exito', `Agregados: ${d.agregados ?? 0}. Ya estaban: ${d.yaEstaban ?? 0}.${faltan}`);
    bloque.recargar();
  }
});

main.querySelector('[data-miembros]').addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-accion="quitar"]');
  if (!boton) return;
  const miembro = lista?.miembros.find((m) => String(m.id) === boton.value);
  cambiarEstado({
    confirmar,
    notificar,
    titulo: 'Quitar de la lista',
    mensaje: `¿Quitar a ${miembro?.nombreCompleto ?? 'este cliente'} de «${lista?.nombre}»?`,
    textoConfirmar: 'Quitar',
    peligro: true,
    accion: () => listas.miembros(id, { quitar: [Number(boton.value)] }),
    alTerminar: () => bloque.recargar()
  });
});

main.querySelector('[data-exportar]').addEventListener('click', async (e) => {
  const boton = e.currentTarget;
  boton.disabled = true;
  try {
    const { datos } = await listas.exportar(id);
    const filas = [['Documento', 'Nombre', 'Correo', 'Ciudad', 'Telegram', 'Elegible'], ...datos.miembros.map((m) => [m.documento, m.nombreCompleto, m.email, m.ciudad, m.telegram ? 'Sí' : 'No', m.elegible ? 'Sí' : 'No'])];
    descargarTexto(main.querySelector('[data-descarga]'), aCsv(filas));
    notificar(`Se exportaron ${datos.total} miembros de «${datos.lista.nombre}».`);
  } catch (error) {
    notificar(error.mensajeUsuario ?? error.message, 'error');
  } finally {
    boton.disabled = false;
  }
});
bloque.recargar();
