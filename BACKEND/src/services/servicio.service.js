/**
 * services/servicio.service.js
 * ---------------------------------------------------------------------
 * Servicios (spec 010): HU-62 a HU-66 (FR-001..FR-005, RN-17).
 * verificarActivo() lo usan agenda (012), reservas (013) y eventos (014).
 *
 * Indicador de desempeno (spec 020)
 */

const db = require('../config/database');
const { Servicio } = require('../models/Servicio');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADOS, REGLAS_SERVICIO: R, BITACORA } = require('../utils/constants');
const { rangoIndicador, NOCHE_VENTA } = require('../utils/indicadores');

class ServicioService {
  #ordenes = { nombre: 's.nombre ASC', '-nombre': 's.nombre DESC', precio: 's.precio ASC, s.nombre ASC', '-precio': 's.precio DESC, s.nombre ASC' };

  #normalizar(datos) {
    const limpios = formato.soloCamposPermitidos(datos, [...Servicio.CAMPOS_EDITABLES, 'imagenTamanoBytes']);
    for (const [campo, valor] of Object.entries(limpios)) if (typeof valor === 'string') limpios[campo] = formato.limpiarTexto(valor);
    return limpios;
  }

  #validar(datos, creando) {
    const e = new ColectorErrores();
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 80 });
    if (hay('descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 500 });
    if (hay('categoria')) e.exigirValorDeLista('categoria', datos.categoria, R.CATEGORIAS);
    if (hay('precio')) e.exigirNumero('precio', datos.precio, { minimo: 0, maximo: R.PRECIO_MAXIMO });
    if (hay('imagenUrl')) {
      e.exigirTexto('imagenUrl', datos.imagenUrl, { requerido: false, maximo: 255, patron: /^https?:\/\/\S+$/, ejemplo: 'https://...' });
      const extension = String(datos.imagenUrl ?? '').split('?')[0].split('.').pop().toLowerCase();
      if (datos.imagenUrl && !e.tieneError('imagenUrl') && !R.FORMATOS_IMAGEN.includes(extension)) e.agregar('imagenUrl', MENSAJES.SERVICIO.IMAGEN_FORMATO);
    }
    if (Object.hasOwn(datos, 'imagenTamanoBytes')) {
      e.exigirEntero('imagenTamanoBytes', datos.imagenTamanoBytes, { minimo: 1 });
      if (Number(datos.imagenTamanoBytes) > R.TAMANO_IMAGEN_BYTES) e.agregar('imagenTamanoBytes', MENSAJES.SERVICIO.IMAGEN_TAMANO);
    }
    e.lanzarSiHay(creando ? 'No se pudo registrar el servicio porque hay datos invalidos.' : 'No se pudo actualizar el servicio porque hay datos invalidos.');
  }

  async #verificarNombre(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_servicio FROM servicios WHERE nombre = ? AND id_servicio <> ?', [nombre, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.SERVICIO.DUPLICADO);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute('SELECT * FROM servicios WHERE id_servicio = ? FOR UPDATE', [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.SERVICIO.NO_EXISTE(id));
    return Servicio.desdeFila(filas[0]);
  }

  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_SERVICIOS,
      accion,
      entidad: BITACORA.ENTIDAD_SERVICIO,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  /** HU-62 · FR-001 */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const servicio = new Servicio({ ...datos, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      const f = servicio.aFilaBaseDatos();
      const [r] = await conexion.execute(
        'INSERT INTO servicios (nombre, descripcion, categoria, precio, imagen_url, estado, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [f.nombre, f.descripcion, f.categoria, f.precio, f.imagen_url, f.estado, f.fecha_creacion]
      );
      servicio.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, servicio.id, null, servicio.aInstantanea());
    });
    return this.obtenerPorId(servicio.id);
  }

  /** HU-63 · FR-002: ?q (nombre o parte), ?categoria, ?estado, ?sort */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('categoria', filtros.categoria, R.CATEGORIAS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) filtro.agregar('(s.nombre LIKE ? OR s.categoria LIKE ?)', patronLike(texto), patronLike(texto.replace(/\s+/g, '_')));
    filtro.siHay(filtros.categoria, 's.categoria = ?');
    filtro.siHay(filtros.estado, 's.estado = ?');
    const pagina = await listarPaginado({ select: 's.*', desde: 'servicios s', filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Servicio.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno('SELECT * FROM servicios WHERE id_servicio = ?', [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.SERVICIO.NO_EXISTE(id));
    return Servicio.desdeFila(fila);
  }

  /** HU-64 · FR-003: parcial o total (PUT y PATCH). Las reservas guardan su propio precio (caso limite). */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    const editables = formato.soloCamposPermitidos(datos, Servicio.CAMPOS_EDITABLES);
    if (formato.estaVacio(editables)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Servicio.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    if (Object.hasOwn(editables, 'nombre')) await this.#verificarNombre(editables.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const servicio = await this.#obtenerParaEditar(conexion, id);
      const anterior = servicio.aInstantanea();
      for (const [campo, valor] of Object.entries(editables)) servicio[campo] = valor;
      servicio.marcarActualizado();
      const f = servicio.aFilaBaseDatos();
      await conexion.execute(
        'UPDATE servicios SET nombre = ?, descripcion = ?, categoria = ?, precio = ?, imagen_url = ?, fecha_actualizacion = ? WHERE id_servicio = ?',
        [f.nombre, f.descripcion, f.categoria, f.precio, f.imagen_url, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, servicio.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-65 · FR-004 */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const servicio = await this.#obtenerParaEditar(conexion, id);
      const anterior = servicio.estado;
      if (anterior === datos.estado) throw AppError.reglaNegocio(MENSAJES.SERVICIO.MISMO_ESTADO(anterior));
      servicio.cambiarEstado(datos.estado);
      servicio.marcarActualizado();
      const f = servicio.aFilaBaseDatos();
      await conexion.execute('UPDATE servicios SET estado = ?, fecha_actualizacion = ? WHERE id_servicio = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: datos.estado });
    });
    return this.obtenerPorId(id);
  }

  /**
   * RN-17: servicio existente y activo (para reservas, fichas tecnicas y agenda).
   * @returns {Promise<Servicio>}
   */
  async verificarActivo(conexion, idServicio, campo = 'idServicio') {
    const sql = 'SELECT * FROM servicios WHERE id_servicio = ? FOR SHARE';
    const fila = conexion ? (await conexion.execute(sql, [idServicio]))[0][0] : await db.obtenerUno(sql.replace(' FOR SHARE', ''), [idServicio]);
    if (!fila) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo, mensaje: MENSAJES.SERVICIO.NO_EXISTE(idServicio) }]);
    const servicio = Servicio.desdeFila(fila);
    if (!servicio.estaActivo()) throw AppError.reglaNegocio(MENSAJES.SERVICIO.INACTIVO(servicio.nombre));
    return servicio;
  }

  /**
   * HU-66 · FR-005: veces solicitado en reservas y eventos e ingresos generados.
   * Las ventas solo registran productos (spec 017), por eso "ventas" es 0.
   */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('categoria', filtros.categoria, R.CATEGORIAS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirId('servicio', filtros.servicio, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();

    const rango = (columna) => {
      const condiciones = [];
      const parametros = [];
      if (filtros.desde) {
        condiciones.push(`${columna} >= ?`);
        parametros.push(filtros.desde);
      }
      if (filtros.hasta) {
        condiciones.push(`${columna} <= ?`);
        parametros.push(filtros.hasta);
      }
      return { sql: condiciones.length ? `AND ${condiciones.join(' AND ')}` : '', parametros };
    };
    const enReservas = rango('r.fecha');
    const enEventos = rango('ev.fecha');
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.categoria, 's.categoria = ?');
    filtro.siHay(filtros.estado, 's.estado = ?');
    filtro.siHay(filtros.servicio, 's.id_servicio = ?', Number(filtros.servicio));

    const filas = await db.ejecutar(
      `SELECT s.*,
         (SELECT COUNT(*) FROM detalle_reserva dr INNER JOIN reservas r ON r.id_reserva = dr.id_reserva
           WHERE dr.id_servicio = s.id_servicio AND r.estado <> 'cancelada' ${enReservas.sql}) AS en_reservas,
         (SELECT COALESCE(SUM(dr.cantidad * dr.precio_unitario), 0) FROM detalle_reserva dr INNER JOIN reservas r ON r.id_reserva = dr.id_reserva
           WHERE dr.id_servicio = s.id_servicio AND r.estado <> 'cancelada' ${enReservas.sql}) AS ingresos_reservas,
         (SELECT COUNT(*) FROM ficha_servicio fs INNER JOIN ficha_tecnica ft ON ft.id_ficha_tecnica = fs.id_ficha_tecnica
            INNER JOIN evento ev ON ev.id_evento = ft.id_evento
           WHERE fs.id_servicio = s.id_servicio AND ev.estado <> 'cancelado' ${enEventos.sql}) AS en_eventos,
         (SELECT COALESCE(SUM(fs.cantidad_requerida), 0) * s.precio FROM ficha_servicio fs INNER JOIN ficha_tecnica ft ON ft.id_ficha_tecnica = fs.id_ficha_tecnica
            INNER JOIN evento ev ON ev.id_evento = ft.id_evento
           WHERE fs.id_servicio = s.id_servicio AND ev.estado <> 'cancelado' ${enEventos.sql}) AS ingresos_eventos
       FROM servicios s ${filtro.where} ORDER BY s.categoria, s.nombre`,
      [...enReservas.parametros, ...enReservas.parametros, ...enEventos.parametros, ...enEventos.parametros, ...filtro.parametros]
    );
    const servicios = filas.map((f) => {
      const s = Servicio.desdeFila(f);
      const ingresos = Math.round((Number(f.ingresos_reservas) + Number(f.ingresos_eventos)) * 100) / 100;
      return {
        id: s.id,
        nombre: s.nombre,
        categoria: s.categoria,
        estado: s.estado,
        precio: s.precio,
        solicitudes: { reservas: Number(f.en_reservas), eventos: Number(f.en_eventos), ventas: 0, total: Number(f.en_reservas) + Number(f.en_eventos) },
        ingresosGenerados: ingresos
      };
    });
    return {
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null, categoria: filtros.categoria ?? null, estado: filtros.estado ?? null },
      totalSolicitudes: servicios.reduce((s, x) => s + x.solicitudes.total, 0),
      totalIngresos: Math.round(servicios.reduce((s, x) => s + x.ingresosGenerados, 0) * 100) / 100,
      servicios
    };
  }

  // ================================================================ Indicador de desempeno (spec 020)

  // ---------------------------------------------------------------- HU-141
  /** HU-141 · FR-002: solicitudes por servicio (reservas, fichas tecnicas y ventas) y participacion. */
  async serviciosSolicitados(filtros = {}) {
    const r = rangoIndicador(filtros);
    const filas = await db.ejecutar(
      `SELECT s.id_servicio, s.nombre, s.categoria, s.estado,
              COALESCE((SELECT SUM(d.cantidad) FROM detalle_reserva d INNER JOIN reservas re ON re.id_reserva = d.id_reserva
                        WHERE d.id_servicio = s.id_servicio AND re.estado <> 'cancelada' AND re.fecha BETWEEN ? AND ?), 0) AS reservas,
              COALESCE((SELECT SUM(fs.cantidad_requerida) FROM ficha_servicio fs INNER JOIN ficha_tecnica ft ON ft.id_ficha_tecnica = fs.id_ficha_tecnica
                        INNER JOIN evento ev ON ev.id_evento = ft.id_evento
                        WHERE fs.id_servicio = s.id_servicio AND ev.estado <> 'cancelado' AND ev.fecha BETWEEN ? AND ?), 0) AS fichas,
              COALESCE((SELECT SUM(dv.cantidad) FROM detalle_ventas dv INNER JOIN ventas v ON v.id_venta = dv.id_venta
                        WHERE dv.id_servicio = s.id_servicio AND v.estado <> 'anulada' AND ${NOCHE_VENTA} BETWEEN ? AND ?), 0) AS ventas
       FROM servicios s`,
      [r.desde, r.hasta, r.desde, r.hasta, r.desde, r.hasta]
    );
    const servicios = filas.map((f) => {
      const total = Number(f.reservas) + Number(f.fichas) + Number(f.ventas);
      return { idServicio: f.id_servicio, servicio: f.nombre, categoria: f.categoria, estado: f.estado, solicitudes: total, porOrigen: { reservas: Number(f.reservas), fichasTecnicas: Number(f.fichas), ventas: Number(f.ventas) } };
    });
    const total = servicios.reduce((s, x) => s + x.solicitudes, 0);
    servicios.forEach((x) => (x.porcentaje = total === 0 ? 0 : Math.round((x.solicitudes / total) * 10000) / 100));
    const porNombre = (a, b) => a.servicio.localeCompare(b.servicio, 'es');
    const mas = servicios.filter((x) => x.solicitudes > 0).sort((a, b) => b.solicitudes - a.solicitudes || porNombre(a, b)).slice(0, 10);
    const menos = servicios.filter((x) => x.estado === 'activo').sort((a, b) => a.solicitudes - b.solicitudes || porNombre(a, b)).slice(0, 10);
    if (filtros.orden === 'asc') mas.reverse();
    if (filtros.orden === 'desc') menos.reverse();
    return { ...r, totalSolicitudes: total, masSolicitados: mas, menosSolicitados: menos, sinDatos: total === 0 };
  }
}

module.exports = new ServicioService();
