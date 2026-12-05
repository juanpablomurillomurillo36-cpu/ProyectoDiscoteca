/**
 * services/listaDestinatarios.service.js
 * ---------------------------------------------------------------------
 * Listas de destinatarios (spec 018, HU-131, FR-010, FR-011):
 * criterios (categoria, nivel VIP, solo VIP, ciudad, genero) + miembros manuales,
 * con el conteo de elegibles (RN-36) y de cuantos tienen Telegram vinculado.
 * Importar / exportar en JSON (decision del equipo: solo JSON).
 * destinatarios() es la fuente de las campanas.
 *
 * Listas automaticas (2026-12-05): el sistema mantiene una lista con todos los clientes
 * que aceptan notificaciones, una por genero, una por ciudad y una por mes de cumpleanos.
 * Se sincronizan al listar; no se editan, no se eliminan y no admiten miembros manuales.
 */

const db = require('../config/database');
const { ListaDestinatarios } = require('../models/ListaDestinatarios');
const bitacora = require('./bitacora.service');
const suscripcionService = require('./suscripcionCliente.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');
const listaClienteService = require('./listaCliente.service');
const ubicaciones = require('../utils/ubicaciones');

const MESES = Object.freeze(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']);
const capital = (texto) => String(texto).charAt(0).toUpperCase() + String(texto).slice(1);

const tipoSuscripcion = (tipo) => (R.TIPOS_SUSCRIPCION.includes(tipo) ? tipo : 'promocion');

class ListaDestinatariosService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_LISTA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #validar(datos, completo) {
    const e = new ColectorErrores();
    if (completo || Object.hasOwn(datos, 'nombre')) e.exigirTexto('nombre', datos.nombre, { requerido: completo, minimo: 3, maximo: 80 });
    if (completo || Object.hasOwn(datos, 'tipoNotificacion')) e.exigirValorDeLista('tipoNotificacion', datos.tipoNotificacion, R.TIPOS_PLANTILLA, { requerido: completo });
    if (Object.hasOwn(datos, 'criterios') && datos.criterios !== null) {
      const c = datos.criterios;
      if (typeof c !== 'object' || Array.isArray(c)) e.agregar('criterios', MENSAJES.LISTA.CRITERIOS_INVALIDOS(ListaDestinatarios.CRITERIOS));
      else {
        const extra = Object.keys(c).filter((k) => !ListaDestinatarios.CRITERIOS.includes(k));
        if (extra.length) e.agregar('criterios', MENSAJES.LISTA.CRITERIOS_INVALIDOS(ListaDestinatarios.CRITERIOS));
        e.exigirId('criterios.categoria', c.categoria, { requerido: false });
        e.exigirId('criterios.nivelVip', c.nivelVip, { requerido: false });
        e.exigirBooleano('criterios.soloVip', c.soloVip, { requerido: false });
        e.exigirTexto('criterios.ciudad', c.ciudad, { requerido: false, maximo: 60 });
        e.exigirTexto('criterios.genero', c.genero, { requerido: false, maximo: 20 });
        e.exigirEntero('criterios.mesNacimiento', c.mesNacimiento, { requerido: false, minimo: 1, maximo: 12 });
        if (c.codigoMunicipio !== undefined && c.codigoMunicipio !== null && c.codigoMunicipio !== '' && ubicaciones.municipio(c.codigoMunicipio) === null) {
          e.agregar('criterios.codigoMunicipio', MENSAJES.LISTA.MUNICIPIO_INVALIDO);
        }
      }
    }
    if (Object.hasOwn(datos, 'miembros')) e.exigirListaIds('miembros', datos.miembros, { minimo: 0 });
    e.lanzarSiHay();
  }

  /** SQL de pertenencia a la lista (criterios OR miembros manuales). */
  #pertenencia(lista) {
    const partes = [];
    const parametros = [];
    const c = lista.criterios;
    if (c.categoria) (partes.push('c.id_categoria_cliente = ?'), parametros.push(Number(c.categoria)));
    if (c.nivelVip) (partes.push("EXISTS (SELECT 1 FROM clientes_vip cv WHERE cv.id_cliente = c.id_cliente AND cv.id_nivel = ? AND cv.estado = 'activo')"), parametros.push(Number(c.nivelVip)));
    if (c.soloVip) partes.push("EXISTS (SELECT 1 FROM clientes_vip cv WHERE cv.id_cliente = c.id_cliente AND cv.estado = 'activo')");
    if (c.ciudad) (partes.push('c.ciudad = ?'), parametros.push(c.ciudad));
    if (c.codigoMunicipio) (partes.push('c.codigo_municipio = ?'), parametros.push(String(c.codigoMunicipio)));
    if (c.genero) (partes.push('c.genero = ?'), parametros.push(c.genero));
    if (c.mesNacimiento) (partes.push('MONTH(c.fecha_nacimiento) = ?'), parametros.push(Number(c.mesNacimiento)));
    // Automatica: solo criterios (sin criterios = todos los clientes).
    if (lista.esAutomatica) return { sql: partes.length ? `(${partes.join(' AND ')})` : '1 = 1', parametros };
    const manual = 'c.id_cliente IN (SELECT lc.id_cliente FROM lista_cliente lc WHERE lc.id_lista = ?)';
    const sql = partes.length ? `((${partes.join(' AND ')}) OR ${manual})` : manual;
    return { sql, parametros: [...parametros, lista.id] };
  }

  /**
   * Miembros con su canal y si son elegibles (RN-36).
   * @returns {Promise<Array<{ fila, elegible }>>}
   */
  async miembros(lista, tipo = lista.tipoNotificacion) {
    const p = this.#pertenencia(lista);
    const cond = suscripcionService.condicionElegible(tipoSuscripcion(tipo));
    const filas = await db.ejecutar(
      `SELECT ${suscripcionService.COLUMNAS_DESTINATARIO}, c.documento, c.ciudad, c.genero, (${cond.sql}) AS elegible,
              EXISTS (SELECT 1 FROM lista_cliente lc WHERE lc.id_lista = ? AND lc.id_cliente = c.id_cliente) AS manual
       FROM clientes c WHERE ${p.sql}${lista.esAutomatica ? ` AND ${cond.sql}` : ''} ORDER BY c.primer_nombre, c.primer_apellido, c.id_cliente`,
      [...cond.parametros, lista.id, ...p.parametros, ...(lista.esAutomatica ? cond.parametros : [])]
    );
    return filas.map((fila) => ({ fila, elegible: Number(fila.elegible) === 1 }));
  }

  /** Campanas: miembros de la lista, o todos los elegibles si no hay lista. */
  async destinatarios(idLista, tipo) {
    if (idLista !== null && idLista !== undefined) return this.miembros(await this.obtenerPorId(idLista), tipo);
    const cond = suscripcionService.condicionElegible(tipoSuscripcion(tipo));
    const filas = await db.ejecutar(`SELECT ${suscripcionService.COLUMNAS_DESTINATARIO} FROM clientes c WHERE ${cond.sql} ORDER BY c.id_cliente`, cond.parametros);
    return filas.map((fila) => ({ fila, elegible: true }));
  }

  async #conteo(lista) {
    const miembros = await this.miembros(lista);
    const elegibles = miembros.filter((m) => m.elegible);
    return { miembros: miembros.length, elegibles: elegibles.length, conTelegram: elegibles.filter((m) => m.fila.chat_id !== null).length };
  }

  async obtenerPorId(id) {
    const lista = ListaDestinatarios.desdeFila(await db.obtenerUno('SELECT * FROM listas_destinatarios WHERE id_lista = ?', [id]));
    if (lista === null) throw AppError.noEncontrado(MENSAJES.LISTA.NO_EXISTE(id));
    return lista;
  }

  /** 409 si la lista la mantiene el sistema. */
  async exigirManual(id) {
    const lista = await this.obtenerPorId(id);
    if (lista.esAutomatica) throw AppError.reglaNegocio(MENSAJES.LISTA.AUTOMATICA);
    return lista;
  }

  /** Listas automaticas que deben existir hoy: { clave, nombre, tipo, criterios }. */
  async #automaticasEsperadas() {
    const esperadas = [{ clave: 'todos', nombre: 'Todos los que aceptan notificaciones', tipo: 'general', criterios: {} }];
    const generos = await db.ejecutar("SELECT DISTINCT genero FROM clientes WHERE genero IS NOT NULL AND genero <> '' ORDER BY genero");
    for (const { genero } of generos) esperadas.push({ clave: `genero:${genero}`.slice(0, 40), nombre: `Género: ${capital(genero)}`, tipo: 'general', criterios: { genero } });
    const municipios = await db.ejecutar('SELECT DISTINCT codigo_municipio FROM clientes WHERE codigo_municipio IS NOT NULL ORDER BY codigo_municipio');
    for (const { codigo_municipio: codigo } of municipios) {
      const m = ubicaciones.municipio(codigo);
      if (m) esperadas.push({ clave: `ciudad:${codigo}`, nombre: `Ciudad: ${m.nombre} (${m.departamento.nombre})`.slice(0, 80), tipo: 'general', criterios: { codigoMunicipio: codigo } });
    }
    MESES.forEach((mes, i) => esperadas.push({ clave: `mes:${i + 1}`, nombre: `Cumpleaños en ${mes}`, tipo: 'cumpleanos', criterios: { mesNacimiento: i + 1 } }));
    return esperadas;
  }

  /**
   * Crea las automaticas que faltan y quita las que ya no aplican (si ninguna campana las usa).
   * Si el nombre lo tiene una lista manual, la automatica se crea con " (automatica)".
   */
  async sincronizarAutomaticas() {
    const esperadas = await this.#automaticasEsperadas();
    const existentes = new Map((await db.ejecutar('SELECT id_lista, clave_automatica FROM listas_destinatarios WHERE automatica = 1')).map((f) => [f.clave_automatica, f.id_lista]));
    for (const a of esperadas) {
      if (existentes.has(a.clave)) continue;
      for (const nombre of [a.nombre, `${a.nombre} (automatica)`.slice(0, 80)]) {
        try {
          await db.ejecutar('INSERT INTO listas_destinatarios (nombre, tipo_notificacion, criterios, automatica, clave_automatica, fecha_creacion) VALUES (?, ?, ?, 1, ?, NOW())', [nombre, a.tipo, Object.keys(a.criterios).length ? JSON.stringify(a.criterios) : null, a.clave]);
          break;
        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') throw error;
          // La clave ya la creo otra peticion en paralelo: listo.
          const ya = await db.obtenerUno('SELECT 1 AS si FROM listas_destinatarios WHERE clave_automatica = ?', [a.clave]);
          if (ya) break;
        }
      }
    }
    const vigentes = new Set(esperadas.map((a) => a.clave));
    for (const [clave, id] of existentes) {
      if (!vigentes.has(clave)) await db.ejecutar('DELETE FROM listas_destinatarios WHERE id_lista = ? AND NOT EXISTS (SELECT 1 FROM campanas WHERE id_lista = ?)', [id, id]);
    }
  }

  async #conConteo(lista) {
    lista.conteo = await this.#conteo(lista);
    return lista;
  }

  async #verificarNombre(nombre, idExcluido = null) {
    const fila = await db.obtenerUno('SELECT id_lista FROM listas_destinatarios WHERE nombre = ? AND id_lista <> ?', [nombre, idExcluido ?? 0]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.LISTA.NOMBRE_DUPLICADO);
  }

  async #verificarClientes(conexion, ids) {
    if (ids.length === 0) return;
    const [filas] = await conexion.execute(`SELECT id_cliente FROM clientes WHERE id_cliente IN (${ids.map(() => '?').join(', ')})`, ids);
    const existentes = new Set(filas.map((f) => f.id_cliente));
    const faltan = ids.filter((id) => !existentes.has(id));
    if (faltan.length) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'miembros', mensaje: MENSAJES.LISTA.CLIENTES_NO_EXISTEN(faltan) }]);
  }

  /** ?q (nombre), ?tipo, ?automatica=true|false */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_PLANTILLA, { requerido: false });
    e.exigirValorDeLista('automatica', filtros.automatica, ['true', 'false'], { requerido: false });
    e.lanzarSiHay();
    await this.sincronizarAutomaticas();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    filtro.siHay(texto, 'l.nombre LIKE ?', patronLike(texto));
    filtro.siHay(filtros.tipo, 'l.tipo_notificacion = ?');
    filtro.siHay(filtros.automatica === undefined ? undefined : (filtros.automatica === 'true' ? 1 : 0), 'l.automatica = ?');
    const pagina = await listarPaginado({ select: 'l.*', desde: 'listas_destinatarios l', filtro, orden: 'l.automatica, IF(l.automatica = 1, l.id_lista, 0), l.nombre', query: filtros });
    const datos = [];
    for (const fila of pagina.filas) datos.push(await this.#conConteo(ListaDestinatarios.desdeFila(fila)));
    return { ...pagina, datos };
  }

  /** Detalle con los miembros (y por que no recibiria cada uno). */
  async obtenerDetalle(id) {
    const lista = await this.#conConteo(await this.obtenerPorId(id));
    const miembros = [];
    for (const { fila, elegible } of await this.miembros(lista)) {
      miembros.push({
        id: fila.id_cliente,
        nombreCompleto: [fila.primer_nombre, fila.primer_apellido].filter(Boolean).join(' '),
        ciudad: fila.ciudad,
        manual: Number(fila.manual) === 1,
        telegram: fila.chat_id !== null,
        correo: Boolean(fila.email),
        elegible,
        motivo: elegible ? null : await suscripcionService.motivoExclusion(fila, tipoSuscripcion(lista.tipoNotificacion))
      });
    }
    return { ...lista.toJSON(), miembros };
  }

  /** HU-131 esc. 1 */
  async crear(datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, [...ListaDestinatarios.CAMPOS_EDITABLES, 'miembros']);
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const lista = new ListaDestinatarios(datos);
    await db.conTransaccion(async (conexion) => {
      const f = lista.aFilaBaseDatos();
      const [r] = await conexion.execute('INSERT INTO listas_destinatarios (nombre, tipo_notificacion, criterios, fecha_creacion) VALUES (?, ?, ?, ?)', [f.nombre, f.tipo_notificacion, f.criterios, f.fecha_creacion]);
      lista.id = r.insertId;
      const ids = [...new Set((datos.miembros ?? []).map(Number))];
      await this.#verificarClientes(conexion, ids);
      await listaClienteService.agregar(conexion, lista.id, ids);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, lista.id, null, { ...lista.aInstantanea(), miembros: ids });
    });
    return this.obtenerDetalle(lista.id);
  }

  async actualizar(id, datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, ListaDestinatarios.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(ListaDestinatarios.CAMPOS_EDITABLES));
    if (typeof datos.nombre === 'string') datos.nombre = formato.limpiarTexto(datos.nombre);
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM listas_destinatarios WHERE id_lista = ? FOR UPDATE', [id]);
      const lista = ListaDestinatarios.desdeFila(filas[0]);
      if (lista === null) throw AppError.noEncontrado(MENSAJES.LISTA.NO_EXISTE(id));
      if (lista.esAutomatica) throw AppError.reglaNegocio(MENSAJES.LISTA.AUTOMATICA);
      const anterior = lista.aInstantanea();
      lista.aplicarCambios(datos);
      const f = lista.aFilaBaseDatos();
      await conexion.execute('UPDATE listas_destinatarios SET nombre = ?, tipo_notificacion = ?, criterios = ?, fecha_actualizacion = ? WHERE id_lista = ?', [f.nombre, f.tipo_notificacion, f.criterios, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, lista.aInstantanea());
    });
    return this.obtenerDetalle(id);
  }

  /** Usada por campanas -> 409. */
  async eliminar(id, autor) {
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM listas_destinatarios WHERE id_lista = ? FOR UPDATE', [id]);
      const lista = ListaDestinatarios.desdeFila(filas[0]);
      if (lista === null) throw AppError.noEncontrado(MENSAJES.LISTA.NO_EXISTE(id));
      if (lista.esAutomatica) throw AppError.reglaNegocio(MENSAJES.LISTA.AUTOMATICA);
      const [uso] = await conexion.execute('SELECT COUNT(*) AS n FROM campanas WHERE id_lista = ?', [id]);
      if (Number(uso[0].n) > 0) throw AppError.reglaNegocio(MENSAJES.LISTA.EN_USO);
      await conexion.execute('DELETE FROM listas_destinatarios WHERE id_lista = ?', [id]);
      await this.#bitacora(conexion, autor, BITACORA.ELIMINAR, id, lista.aInstantanea(), null);
    });
  }
}

module.exports = new ListaDestinatariosService();
