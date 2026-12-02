/**
 * services/compra.service.js
 * ---------------------------------------------------------------------
 * Compras (spec 006):
 *  HU-33 registrar + adjuntos   (FR-001, FR-002, RN-07 de la 004)
 *  HU-34 consultar              (FR-003)
 *  HU-35 actualizar             (FR-004, FR-005, RN-11)
 *  HU-36 cambiar estado         (FR-006, FR-007, RN-10)
 *  HU-37 reporte                (FR-008)
 * HistorialEstadoCompra = bitacora (entidad 'compra', accion 'cambiar_estado').
 */

const db = require('../config/database');
const { Compra } = require('../models/Compra');
const { DetalleCompra } = require('../models/DetalleCompra');
const bitacora = require('./bitacora.service');
const proveedorService = require('./proveedor.service');
const movimientoInventarioService = require('./movimientoInventario.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_COMPRA: R, REGLAS_PRODUCTO, PERIODOS_SQL, ROLES_SISTEMA, BITACORA } = require('../utils/constants');
const detalleCompraService = require('./detalleCompra.service');

const COLUMNAS = `c.id_compra, c.numero, c.fecha_compra, c.id_proveedor, p.nombre AS razon_social, c.descripcion, c.total,
  c.estado, c.id_usuario, c.fecha_creacion, c.fecha_actualizacion`;
const DESDE = 'compras c INNER JOIN proveedores p ON p.id_proveedor = c.id_proveedor';

class CompraService {
  #ordenes = {
    fecha: 'c.fecha_compra ASC, c.id_compra ASC',
    '-fecha': 'c.fecha_compra DESC, c.id_compra DESC',
    numero: 'c.id_compra ASC',
    '-numero': 'c.id_compra DESC',
    total: 'c.total ASC',
    '-total': 'c.total DESC'
  };

  // ---------------------------------------------------------------- privados
  /** HU-33: productos >= 1, cantidad entera > 0, costo > 0, sin repetidos. */
  #validarProductos(e, productos) {
    e.exigirLista('productos', productos, { minimo: 1, mensajeMinimo: MENSAJES.COMPRA.SIN_PRODUCTOS });
    if (!Array.isArray(productos)) return;
    const vistos = new Set();
    productos.forEach((item, i) => {
      e.exigirId(`productos[${i}].idProducto`, item?.idProducto);
      e.exigirEntero(`productos[${i}].cantidad`, item?.cantidad, { minimo: 1 });
      e.exigirNumero(`productos[${i}].costoUnitario`, item?.costoUnitario, { minimo: 0.01, maximo: R.COSTO_MAXIMO });
      if (vistos.has(Number(item?.idProducto))) e.agregar(`productos[${i}].idProducto`, MENSAJES.COMPRA.PRODUCTO_REPETIDO(item.idProducto));
      vistos.add(Number(item?.idProducto));
    });
  }

  #validarFecha(e, fecha, requerido) {
    e.exigirFecha('fechaCompra', fecha, { requerido });
    if (!e.tieneError('fechaCompra') && fecha && fecha > fechas.hoyISO()) e.agregar('fechaCompra', MENSAJES.COMPRA.FECHA_FUTURA);
  }

  #limpiarDescripcion(valor) {
    return typeof valor === 'string' ? formato.limpiarTexto(valor) : valor;
  }

  async #verificarProductosExisten(conexion, productos) {
    const ids = productos.map((p) => Number(p.idProducto));
    const [filas] = await conexion.execute(`SELECT id_producto FROM productos WHERE id_producto IN (${ids.map(() => '?').join(',')})`, ids);
    const existentes = new Set(filas.map((f) => f.id_producto));
    const detalles = ids.filter((id) => !existentes.has(id)).map((id) => ({ campo: 'productos', mensaje: MENSAJES.COMPRA.PRODUCTO_NO_EXISTE(id) }));
    if (detalles.length > 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, detalles);
  }

  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_compra = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.COMPRA.NO_EXISTE(id));
    return detalleCompraService.cargarEn(Compra.desdeFila(filas[0]), conexion);
  }

  #bitacora(conexion, autor, accion, id, valorAnterior, valorNuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_COMPRAS,
      accion,
      entidad: BITACORA.ENTIDAD_COMPRA,
      idEntidad: id,
      valorAnterior,
      valorNuevo
    });
  }

  // ---------------------------------------------------------------- publicos
  /** HU-33 · FR-001: queda pendiente con numero consecutivo y total calculado. */
  async crear(datos, autor) {
    const descripcion = this.#limpiarDescripcion(datos?.descripcion);
    const e = new ColectorErrores();
    this.#validarFecha(e, datos?.fechaCompra, true);
    e.exigirId('idProveedor', datos?.idProveedor);
    e.exigirTexto('descripcion', descripcion, { minimo: 3, maximo: 300 });
    this.#validarProductos(e, datos?.productos);
    e.lanzarSiHay('No se pudo registrar la compra porque hay datos invalidos.');

    const compra = new Compra({
      fechaCompra: datos.fechaCompra,
      idProveedor: datos.idProveedor,
      descripcion,
      idUsuario: autor.id,
      fechaCreacion: new Date()
    }).asignarDetalles(datos.productos.map((p) => DetalleCompra.desdeJSON(p)));

    await db.conTransaccion(async (conexion) => {
      await proveedorService.verificarDisponibleParaCompra(conexion, compra.idProveedor); // RN-07 / FR-006 de la 004
      await this.#verificarProductosExisten(conexion, datos.productos);
      const f = compra.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO compras (fecha_compra, id_proveedor, descripcion, total, estado, id_usuario, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [f.fecha_compra, f.id_proveedor, f.descripcion, f.total, f.estado, f.id_usuario, f.fecha_creacion]
      );
      compra.id = r.insertId;
      compra.numero = Compra.numeroPara(compra.id);
      await conexion.execute('UPDATE compras SET numero = ? WHERE id_compra = ?', [compra.aFilaBaseDatos().numero, compra.id]);
      await detalleCompraService.guardar(conexion, compra.id, compra.detalles);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, compra.id, null, compra.aInstantanea());
    });
    return this.obtenerPorId(compra.id);
  }

  /** HU-34 · FR-003: ?q (numero o descripcion), ?proveedor, ?estado, ?desde, ?hasta, ?sort */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? '-fecha';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar('(c.numero LIKE ? OR c.descripcion LIKE ? OR p.nombre LIKE ?)', patronLike(texto), patronLike(texto), patronLike(texto));
    const proveedor = formato.limpiarTexto(filtros.proveedor);
    if (proveedor !== null) {
      const idProveedor = formato.aEnteroONulo(proveedor);
      if (idProveedor !== null) filtro.agregar('c.id_proveedor = ?', idProveedor);
      else filtro.agregar('p.nombre LIKE ?', patronLike(proveedor));
    }
    filtro.siHay(filtros.estado, 'c.estado = ?');
    filtro.siHay(filtros.desde, 'DATE(c.fecha_compra) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(c.fecha_compra) <= ?');

    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    const hayFiltros = [texto, proveedor, filtros.estado, filtros.desde, filtros.hasta].some((v) => v);
    return { ...pagina, datos: pagina.filas.map((f) => Compra.desdeFila(f)), hayFiltros };
  }

  /** HU-34 esc. 2: productos, adjuntos, estado e historial de estados. */
  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_compra = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.COMPRA.NO_EXISTE(id));
    const compra = await detalleCompraService.cargarEn(Compra.desdeFila(fila));
    const adjuntos = await db.ejecutar('SELECT * FROM adjuntos_compra WHERE id_compra = ? ORDER BY id_adjunto', [id]);
    const historial = (await bitacora.listarPorEntidad(BITACORA.ENTIDAD_COMPRA, id)).filter((b) => b.accion === BITACORA.CAMBIAR_ESTADO);
    return compra
      .asignarAdjuntos(
        adjuntos.map((a) => ({
          id: a.id_adjunto,
          url: a.url,
          nombreArchivo: a.nombre,
          formato: a.formato,
          tamanoBytes: a.tamano_bytes,
          fechaCarga: fechas.aFechaHoraISO(a.fecha_carga)
        }))
      )
      .asignarHistorialEstados(
        historial.map((b) => ({
          estadoAnterior: b.valorAnterior?.estado ?? null,
          estadoNuevo: b.valorNuevo?.estado ?? null,
          comentario: b.valorNuevo?.comentario ?? null,
          idUsuario: b.idUsuario,
          fecha: b.toJSON().fechaHora
        }))
      );
  }

  /** HU-35 · FR-004, FR-005, RN-11 */
  async actualizar(id, datos, autor) {
    const campos = formato.soloCamposPermitidos(datos, ['fechaCompra', 'idProveedor', 'descripcion', 'productos']);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['fechaCompra', 'idProveedor', 'descripcion', 'productos']));
    if (Object.hasOwn(campos, 'descripcion')) campos.descripcion = this.#limpiarDescripcion(campos.descripcion);

    const e = new ColectorErrores();
    if (Object.hasOwn(campos, 'fechaCompra')) this.#validarFecha(e, campos.fechaCompra, true);
    if (Object.hasOwn(campos, 'idProveedor')) e.exigirId('idProveedor', campos.idProveedor);
    if (Object.hasOwn(campos, 'descripcion')) e.exigirTexto('descripcion', campos.descripcion, { minimo: 3, maximo: 300 });
    if (Object.hasOwn(campos, 'productos')) this.#validarProductos(e, campos.productos);
    e.lanzarSiHay('No se pudo actualizar la compra porque hay datos invalidos.');

    await db.conTransaccion(async (conexion) => {
      const compra = await this.obtenerParaEditar(conexion, id);
      if (!compra.esEditable()) throw AppError.reglaNegocio(MENSAJES.COMPRA.NO_EDITABLE(compra.estado));

      if (Object.hasOwn(campos, 'fechaCompra') && campos.fechaCompra !== compra.fechaCompra) {
        if (!autor.tieneRol(ROLES_SISTEMA.ADMINISTRADOR)) throw AppError.prohibido(MENSAJES.COMPRA.FECHA_SOLO_ADMIN);
        if (compra.estado !== R.ESTADO.PENDIENTE) throw AppError.reglaNegocio(MENSAJES.COMPRA.FECHA_SOLO_PENDIENTE);
        compra.fechaCompra = campos.fechaCompra;
      }
      if (Object.hasOwn(campos, 'idProveedor') && Number(campos.idProveedor) !== compra.idProveedor) {
        await proveedorService.verificarDisponibleParaCompra(conexion, Number(campos.idProveedor));
        compra.idProveedor = campos.idProveedor;
      }
      if (Object.hasOwn(campos, 'descripcion')) compra.descripcion = campos.descripcion;

      const anterior = compra.aInstantanea();
      if (Object.hasOwn(campos, 'productos')) {
        await this.#verificarProductosExisten(conexion, campos.productos);
        compra.asignarDetalles(campos.productos.map((p) => DetalleCompra.desdeJSON(p)));
        await detalleCompraService.guardar(conexion, id, compra.detalles);
      }
      compra.marcarActualizado();
      const f = compra.aFilaBaseDatos();
      await conexion.execute(
        'UPDATE compras SET fecha_compra = ?, id_proveedor = ?, descripcion = ?, total = ?, fecha_actualizacion = ? WHERE id_compra = ?',
        [f.fecha_compra, f.id_proveedor, f.descripcion, f.total, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, compra.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-36 · FR-006, FR-007, RN-10: al recibir suma existencias y recalcula el costo promedio. */
  async cambiarEstado(id, datos, autor) {
    const comentario = this.#limpiarDescripcion(datos?.comentario);
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.exigirTexto('comentario', comentario, { minimo: 3, maximo: 200 });
    e.lanzarSiHay();
    const estadoNuevo = datos.estado;

    await db.conTransaccion(async (conexion) => {
      const compra = await this.obtenerParaEditar(conexion, id);
      const anterior = compra.estado;
      if (anterior === R.ESTADO.RECIBIDA && estadoNuevo === R.ESTADO.ANULADA) throw AppError.reglaNegocio(MENSAJES.COMPRA.ANULAR_RECIBIDA);
      if (!compra.puedePasarA(estadoNuevo)) {
        throw AppError.reglaNegocio(MENSAJES.COMPRA.TRANSICION_INVALIDA(anterior, estadoNuevo, compra.estadosSiguientes()));
      }

      if (estadoNuevo === R.ESTADO.RECIBIDA) {
        for (const detalle of compra.detalles) {
          await movimientoInventarioService.registrarMovimiento(conexion, {
            idProducto: detalle.idProducto,
            tipo: REGLAS_PRODUCTO.MOVIMIENTO.COMPRA,
            cantidad: detalle.cantidad,
            costoUnitario: detalle.costoUnitario,
            motivo: `Compra recibida ${compra.numero}`,
            documentoRef: compra.numero,
            idUsuario: autor.id
          });
        }
      }

      compra.cambiarEstado(estadoNuevo);
      compra.marcarActualizado();
      const f = compra.aFilaBaseDatos();
      await conexion.execute('UPDATE compras SET estado = ?, fecha_actualizacion = ? WHERE id_compra = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: estadoNuevo, comentario });
    });
    return this.obtenerPorId(id);
  }

  /** HU-37 · FR-008: ?periodo&desde&hasta&proveedor&estado (sin estado se excluyen las anuladas). */
  async reporte(filtros = {}) {
    const periodo = filtros.periodo ?? 'mensual';
    const e = new ColectorErrores();
    e.exigirValorDeLista('periodo', periodo, R.PERIODOS);
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirId('proveedor', filtros.proveedor, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(c.fecha_compra) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(c.fecha_compra) <= ?');
    filtro.siHay(filtros.proveedor, 'c.id_proveedor = ?', Number(filtros.proveedor));
    if (filtros.estado) filtro.agregar('c.estado = ?', filtros.estado);
    else filtro.agregar('c.estado <> ?', R.ESTADO.ANULADA);

    const grupo = PERIODOS_SQL[periodo]('c.fecha_compra');
    const porPeriodo = await db.ejecutar(
      `SELECT ${grupo} AS periodo, COUNT(*) AS compras, SUM(c.total) AS total FROM ${DESDE} ${filtro.where} GROUP BY periodo ORDER BY periodo`,
      filtro.parametros
    );
    const detalle = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY c.fecha_compra, c.id_compra`, filtro.parametros);
    const compras = detalle.map((f) => Compra.desdeFila(f));
    return {
      periodo,
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null, proveedor: filtros.proveedor ? Number(filtros.proveedor) : null, estado: filtros.estado ?? null },
      totalComprado: Math.round(compras.reduce((s, c) => s + c.total, 0) * 100) / 100,
      numeroCompras: compras.length,
      porPeriodo: porPeriodo.map((f) => ({ periodo: f.periodo, compras: Number(f.compras), total: Number(f.total) })),
      compras: compras.map((c) => {
        const j = c.toJSON();
        return { id: j.id, numero: j.numero, fechaCompra: j.fechaCompra, proveedor: j.proveedor, descripcion: j.descripcion, total: j.total, estado: j.estado };
      })
    };
  }
}

module.exports = new CompraService();
