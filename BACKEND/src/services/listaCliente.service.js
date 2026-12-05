/**
 * services/listaCliente.service.js
 * ---------------------------------------------------------------------
 * Miembros manuales de las listas de destinatarios (spec 018, HU-131, FR-010, FR-011).
 * Tabla `lista_cliente`: agregar, quitar, importar y exportar clientes de una lista.
 */

const db = require('../config/database');
const { ListaCliente } = require('../models/ListaCliente');
const bitacora = require('./bitacora.service');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { BITACORA } = require('../utils/constants');
const listaDestinatariosService = () => require('./listaDestinatarios.service'); // carga perezosa: listaDestinatarios.service depende de este

class ListaClienteService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_LISTA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  async #verificarClientes(conexion, ids) {
    if (ids.length === 0) return;
    const [filas] = await conexion.execute(`SELECT id_cliente FROM clientes WHERE id_cliente IN (${ids.map(() => '?').join(', ')})`, ids);
    const existentes = new Set(filas.map((f) => f.id_cliente));
    const faltan = ids.filter((id) => !existentes.has(id));
    if (faltan.length) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'miembros', mensaje: MENSAJES.LISTA.CLIENTES_NO_EXISTEN(faltan) }]);
  }

  async agregar(conexion, idLista, ids) {
    let agregados = 0;
    for (const idCliente of ids) {
      const f = new ListaCliente({ idLista, idCliente }).aFilaBaseDatos();
      // IGNORE: un cliente que ya esta en la lista no se duplica ni se cuenta.
      const [r] = await conexion.execute('INSERT IGNORE INTO lista_cliente (id_lista, id_cliente, fecha_agregado) VALUES (?, ?, ?)', [f.id_lista, f.id_cliente, f.fecha_agregado]);
      agregados += r.affectedRows;
    }
    return agregados;
  }

  /** HU-131 esc. 2: { agregar: [ids], quitar: [ids] } */
  async actualizarMiembros(id, datos, autor) {
    const e = new ColectorErrores();
    if (datos?.agregar === undefined && datos?.quitar === undefined) e.agregar('agregar', MENSAJES.LISTA.MIEMBROS_VACIO);
    e.exigirListaIds('agregar', datos?.agregar, { requerido: false, minimo: 0 });
    e.exigirListaIds('quitar', datos?.quitar, { requerido: false, minimo: 0 });
    e.lanzarSiHay();
    await listaDestinatariosService().exigirManual(id);
    const agregar = [...new Set((datos.agregar ?? []).map(Number))];
    const quitar = [...new Set((datos.quitar ?? []).map(Number))];
    await db.conTransaccion(async (conexion) => {
      await this.#verificarClientes(conexion, agregar);
      await this.agregar(conexion, id, agregar);
      if (quitar.length) await conexion.execute(`DELETE FROM lista_cliente WHERE id_lista = ? AND id_cliente IN (${quitar.map(() => '?').join(', ')})`, [id, ...quitar]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR_MIEMBROS, id, null, { agregar, quitar });
    });
    return listaDestinatariosService().obtenerDetalle(id);
  }

  /** FR-011: { documentos: [] } y/o { ids: [] }; los que no son clientes registrados se informan. */
  async importar(id, datos, autor) {
    const e = new ColectorErrores();
    if (datos?.documentos === undefined && datos?.ids === undefined) e.agregar('documentos', MENSAJES.LISTA.IMPORTACION_VACIA);
    e.exigirLista('documentos', datos?.documentos, { requerido: false, minimo: 1 });
    e.exigirListaIds('ids', datos?.ids, { requerido: false });
    e.lanzarSiHay();
    await listaDestinatariosService().exigirManual(id);
    const documentos = [...new Set((datos.documentos ?? []).map((d) => String(d).trim()).filter(Boolean))];
    const ids = [...new Set((datos.ids ?? []).map(Number))];
    const encontrados = new Map();
    if (documentos.length) {
      const filas = await db.ejecutar(`SELECT id_cliente, documento FROM clientes WHERE documento IN (${documentos.map(() => '?').join(', ')})`, documentos);
      filas.forEach((f) => encontrados.set(`doc:${f.documento}`, f.id_cliente));
    }
    if (ids.length) {
      const filas = await db.ejecutar(`SELECT id_cliente FROM clientes WHERE id_cliente IN (${ids.map(() => '?').join(', ')})`, ids);
      filas.forEach((f) => encontrados.set(`id:${f.id_cliente}`, f.id_cliente));
    }
    const noEncontrados = [...documentos.filter((d) => !encontrados.has(`doc:${d}`)).map((documento) => ({ documento })), ...ids.filter((i) => !encontrados.has(`id:${i}`)).map((idCliente) => ({ id: idCliente }))];
    const aAgregar = [...new Set(encontrados.values())];
    const agregados = await db.conTransaccion(async (conexion) => {
      const n = await this.agregar(conexion, id, aAgregar);
      await this.#bitacora(conexion, autor, 'importar', id, null, { agregados: n, noEncontrados: noEncontrados.length });
      return n;
    });
    return { agregados, yaEstaban: aAgregar.length - agregados, noEncontrados, lista: await listaDestinatariosService().obtenerDetalle(id) };
  }

  /** FR-011: exportacion en JSON. */
  async exportar(id) {
    const lista = await listaDestinatariosService().obtenerPorId(id);
    const miembros = (await listaDestinatariosService().miembros(lista)).map(({ fila, elegible }) => ({
      id: fila.id_cliente,
      documento: fila.documento,
      nombreCompleto: [fila.primer_nombre, fila.primer_apellido].filter(Boolean).join(' '),
      email: fila.email,
      ciudad: fila.ciudad,
      telegram: fila.chat_id !== null,
      elegible
    }));
    return { lista: { id: lista.id, nombre: lista.nombre, tipoNotificacion: lista.tipoNotificacion, criterios: lista.criterios }, total: miembros.length, miembros };
  }
}

module.exports = new ListaClienteService();
