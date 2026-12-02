/**
 * services/producto.service.js
 * ---------------------------------------------------------------------
 * Productos y existencias (spec 005):
 *  HU-25 registrar / actualizar     (FR-001)
 *  HU-26 existencia inicial         (FR-002)
 *  HU-27 consultar existencias      (FR-003)
 *  HU-28 ajustes y kardex           (FR-004, FR-005, RN-08)
 *  HU-29 limites                    (FR-006, RN-08)
 *  HU-30 estado                     (FR-007, FR-008, RN-09)
 *  HU-31 reporte de inventario      (FR-009)
 *  HU-32 alertas                    (FR-010..FR-012)
 *
 * Nucleo de existencias (kardex, RN-08, RN-09) compartido por compras (006), pedidos (016)
 * y ventas (017): registrarMovimiento() bloquea la fila del producto (FOR UPDATE).
 */

const db = require('../config/database');
const { Producto } = require('../models/Producto');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_PRODUCTO: R, BITACORA } = require('../utils/constants');
const movimientoInventarioService = require('./movimientoInventario.service');
const configAlertasStockService = require('./configAlertasStock.service');

class ProductoService {
  #ordenes = {
    nombre: 'p.nombre ASC',
    '-nombre': 'p.nombre DESC',
    codigo: 'p.codigo ASC',
    '-codigo': 'p.codigo DESC',
    existencia: 'p.stock_actual ASC, p.nombre ASC',
    '-existencia': 'p.stock_actual DESC, p.nombre ASC'
  };

  // ---------------------------------------------------------------- privados
  #normalizar(datosCrudos, campos) {
    const datos = formato.soloCamposPermitidos(datosCrudos, campos);
    for (const [campo, valor] of Object.entries(datos)) {
      if (typeof valor === 'string') datos[campo] = formato.limpiarTexto(valor);
    }
    if (typeof datos.codigo === 'string') datos.codigo = datos.codigo.toUpperCase();
    return datos;
  }

  #validarProducto(datos, creando) {
    const e = new ColectorErrores();
    const hay = (campo) => creando || Object.hasOwn(datos, campo);
    if (hay('codigo')) e.exigirTexto('codigo', datos.codigo, { maximo: 20, patron: /^[A-Z0-9-]+$/, ejemplo: 'LIC-001' });
    if (hay('nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 100 });
    if (hay('descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 255 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS);
    if (hay('unidad')) e.exigirTexto('unidad', datos.unidad, { requerido: false, maximo: 20 });
    if (hay('precioVenta')) e.exigirNumero('precioVenta', datos.precioVenta, { minimo: 0.01, maximo: R.PRECIO_MAXIMO });
    if (hay('contieneAlcohol')) e.exigirBooleano('contieneAlcohol', datos.contieneAlcohol, { requerido: false });
    if (creando) this.#validarLimites(e, datos);
    e.lanzarSiHay(creando ? 'No se pudo registrar el producto porque hay datos invalidos.' : 'No se pudo actualizar el producto porque hay datos invalidos.');
  }

  /** RN-08 / FR-006: enteros, minimo >= 0 y minimo < maximo. */
  #validarLimites(e, datos) {
    e.exigirEntero('stockMinimo', datos.stockMinimo, { minimo: 0 });
    e.exigirEntero('stockMaximo', datos.stockMaximo, { minimo: 1 });
    if (!e.tieneError('stockMinimo') && !e.tieneError('stockMaximo') && !Producto.limitesValidos(datos.stockMinimo, datos.stockMaximo)) {
      e.agregar('stockMinimo', MENSAJES.PRODUCTO.LIMITES_INVALIDOS);
    }
  }

  async #verificarCodigo(codigo, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_producto FROM productos WHERE codigo = ? AND id_producto <> ?', [codigo, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.PRODUCTO.DUPLICADO);
  }

  #registrarBitacora(conexion, autor, accion, id, valorAnterior, valorNuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_PRODUCTOS,
      accion,
      entidad: BITACORA.ENTIDAD_PRODUCTO,
      idEntidad: id,
      valorAnterior,
      valorNuevo
    });
  }

  // ---------------------------------------------------------------- publicos
  /** HU-25 · FR-001: activo con existencia 0. */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos, [...Producto.CAMPOS_EDITABLES, 'stockMinimo', 'stockMaximo']);
    this.#validarProducto(datos, true);
    await this.#verificarCodigo(datos.codigo);

    const producto = Producto.desdeJSON({ ...datos, unidad: datos.unidad ?? 'unidad', contieneAlcohol: datos.contieneAlcohol ?? false });
    producto.definirLimites(datos.stockMinimo, datos.stockMaximo);
    await db.conTransaccion(async (conexion) => {
      const f = producto.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO productos (codigo, nombre, descripcion, tipo, unidad, precio_venta, costo_promedio, contiene_alcohol,
                                stock_actual, stock_minimo, stock_maximo, estado, fecha_creacion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [f.codigo, f.nombre, f.descripcion, f.tipo, f.unidad, f.precio_venta, f.costo_promedio, f.contiene_alcohol,
          f.stock_actual, f.stock_minimo, f.stock_maximo, f.estado, f.fecha_creacion]
      );
      producto.id = r.insertId;
      await this.#registrarBitacora(conexion, autor, BITACORA.CREAR, producto.id, null, producto.aInstantanea());
    });
    return this.obtenerPorId(producto.id);
  }

  /** HU-25: actualizar datos descriptivos (los limites van por HU-29 y la existencia por movimientos). */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos, Producto.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Producto.CAMPOS_EDITABLES));
    this.#validarProducto(datos, false);
    if (Object.hasOwn(datos, 'codigo')) await this.#verificarCodigo(datos.codigo, id);

    await db.conTransaccion(async (conexion) => {
      const producto = await this.obtenerBloqueado(conexion, id);
      const anterior = producto.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) producto[campo] = valor;
      producto.marcarActualizado();
      const f = producto.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE productos SET codigo = ?, nombre = ?, descripcion = ?, tipo = ?, unidad = ?, precio_venta = ?, contiene_alcohol = ?,
                fecha_actualizacion = ? WHERE id_producto = ?`,
        [f.codigo, f.nombre, f.descripcion, f.tipo, f.unidad, f.precio_venta, f.contiene_alcohol, f.fecha_actualizacion, id]
      );
      await this.#registrarBitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, producto.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-27 · FR-003: ?q (id o nombre/codigo), ?tipo, ?estado, ?nivel, ?sort, ?page, ?limit */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirValorDeLista('nivel', filtros.nivel, R.NIVELES, { requerido: false });
    e.lanzarSiHay();

    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      filtro.agregar('(p.nombre LIKE ? OR p.codigo LIKE ? OR p.id_producto = ?)', patronLike(texto), patronLike(texto), formato.aEnteroONulo(texto) ?? 0);
    }
    filtro.siHay(filtros.tipo, 'p.tipo = ?');
    filtro.siHay(filtros.estado, 'p.estado = ?');
    // Mismo calculo que Producto.nivel (margen = max(1, ceil(20 % del rango))).
    const margen = `GREATEST(1, CEIL((p.stock_maximo - p.stock_minimo) * ${R.PORCENTAJE_CERCA_MINIMO}))`;
    if (filtros.nivel === 'rojo') filtro.agregar('p.stock_actual <= p.stock_minimo');
    if (filtros.nivel === 'amarillo') filtro.agregar(`p.stock_actual > p.stock_minimo AND p.stock_actual <= p.stock_minimo + ${margen}`);
    if (filtros.nivel === 'verde') filtro.agregar(`p.stock_actual > p.stock_minimo + ${margen}`);

    const pagina = await listarPaginado({ select: 'p.*', desde: 'productos p', filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Producto.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno('SELECT * FROM productos WHERE id_producto = ?', [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.PRODUCTO.NO_EXISTE(id));
    return Producto.desdeFila(fila);
  }

  /** HU-26 · FR-002: una sola vez, entero >= 0, con fecha. */
  async registrarExistenciaInicial(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirEntero('cantidad', datos?.cantidad, { minimo: 0 });
    e.exigirFecha('fecha', datos?.fecha);
    e.lanzarSiHay();

    const resultado = await db.conTransaccion(async (conexion) => {
      await this.obtenerBloqueado(conexion, id); // 404 si no existe
      const [[ya]] = await conexion.execute('SELECT COUNT(*) AS n FROM movimientos_inventario WHERE id_producto = ? AND tipo = ?', [
        id,
        R.MOVIMIENTO.INICIAL
      ]);
      if (Number(ya.n) > 0) throw AppError.reglaNegocio(MENSAJES.PRODUCTO.YA_TIENE_INICIAL);
      const r = await movimientoInventarioService.registrarMovimiento(conexion, {
        idProducto: id,
        tipo: R.MOVIMIENTO.INICIAL,
        cantidad: Number(datos.cantidad),
        motivo: 'Existencia inicial',
        fechaReferencia: datos.fecha,
        idUsuario: autor.id
      });
      await this.#registrarBitacora(conexion, autor, BITACORA.EXISTENCIA_INICIAL, id, null, { cantidad: Number(datos.cantidad), fecha: datos.fecha });
      return r;
    });
    return { producto: resultado.producto, movimiento: resultado.movimiento };
  }

  /** HU-28 · FR-004, FR-005, RN-08: entrada o salida con motivo. */
  async ajustar(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', datos?.tipo, ['entrada', 'salida']);
    e.exigirEntero('cantidad', datos?.cantidad, { minimo: 1 });
    e.exigirTexto('motivo', typeof datos?.motivo === 'string' ? formato.limpiarTexto(datos.motivo) : datos?.motivo, { minimo: 3, maximo: 200 });
    e.lanzarSiHay();

    const esEntrada = datos.tipo === 'entrada';
    const cantidad = Number(datos.cantidad) * (esEntrada ? 1 : -1);
    const resultado = await db.conTransaccion(async (conexion) => {
      const r = await movimientoInventarioService.registrarMovimiento(conexion, {
        idProducto: id,
        tipo: esEntrada ? R.MOVIMIENTO.AJUSTE_ENTRADA : R.MOVIMIENTO.AJUSTE_SALIDA,
        cantidad,
        motivo: formato.limpiarTexto(datos.motivo),
        idUsuario: autor.id,
        controlarMaximo: true
      });
      await this.#registrarBitacora(conexion, autor, BITACORA.AJUSTAR_EXISTENCIAS, id, { existencia: r.producto.existencia - cantidad }, {
        existencia: r.producto.existencia,
        motivo: formato.limpiarTexto(datos.motivo)
      });
      return r;
    });
    if (resultado.alcanzoMinimo) await configAlertasStockService.notificarAlertas([resultado.producto]);
    return { producto: resultado.producto, movimiento: resultado.movimiento };
  }

  /** HU-29 · FR-006 */
  async definirLimites(id, datos, autor) {
    const e = new ColectorErrores();
    this.#validarLimites(e, datos ?? {});
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const producto = await this.obtenerBloqueado(conexion, id);
      const anterior = { stockMinimo: producto.stockMinimo, stockMaximo: producto.stockMaximo };
      producto.definirLimites(datos.stockMinimo, datos.stockMaximo);
      producto.marcarActualizado();
      const f = producto.aFilaBaseDatos();
      await conexion.execute('UPDATE productos SET stock_minimo = ?, stock_maximo = ?, fecha_actualizacion = ? WHERE id_producto = ?', [
        f.stock_minimo,
        f.stock_maximo,
        f.fecha_actualizacion,
        id
      ]);
      await this.#registrarBitacora(conexion, autor, BITACORA.DEFINIR_LIMITES, id, anterior, {
        stockMinimo: producto.stockMinimo,
        stockMaximo: producto.stockMaximo
      });
    });
    return this.obtenerPorId(id);
  }

  /** HU-30 · FR-007: activo <-> inactivo (agotado lo pone el sistema). */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS_MANUALES);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const producto = await this.obtenerBloqueado(conexion, id);
      const anterior = producto.estado;
      const yaActivo = datos.estado === R.ESTADO.ACTIVO && anterior !== R.ESTADO.INACTIVO;
      if (anterior === datos.estado || yaActivo) throw AppError.reglaNegocio(MENSAJES.PRODUCTO.MISMO_ESTADO(anterior));
      producto.cambiarEstadoManual(datos.estado);
      producto.marcarActualizado();
      const f = producto.aFilaBaseDatos();
      await conexion.execute('UPDATE productos SET estado = ?, fecha_actualizacion = ? WHERE id_producto = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#registrarBitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado: producto.estado });
    });
    return this.obtenerPorId(id);
  }

  /** HU-32 · FR-012 */
  async alertas() {
    return this.productosEnAlerta();
  }

  /** HU-31 · FR-009: ?desde&hasta&producto&tipo */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirId('producto', filtros.producto, { requerido: false });
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.producto, 'p.id_producto = ?', Number(filtros.producto));
    filtro.siHay(filtros.tipo, 'p.tipo = ?');
    const periodo = [];
    const condicionesPeriodo = [];
    if (filtros.desde) {
      condicionesPeriodo.push('DATE(m.fecha) >= ?');
      periodo.push(filtros.desde);
    }
    if (filtros.hasta) {
      condicionesPeriodo.push('DATE(m.fecha) <= ?');
      periodo.push(filtros.hasta);
    }
    const enPeriodo = condicionesPeriodo.length > 0 ? `AND ${condicionesPeriodo.join(' AND ')}` : '';

    const filas = await db.ejecutar(
      `SELECT p.*,
              COALESCE(SUM(CASE WHEN m.cantidad > 0 THEN m.cantidad END), 0) AS entradas,
              COALESCE(SUM(CASE WHEN m.cantidad < 0 THEN -m.cantidad END), 0) AS salidas
       FROM productos p
       LEFT JOIN movimientos_inventario m ON m.id_producto = p.id_producto ${enPeriodo}
       ${filtro.where}
       GROUP BY p.id_producto
       ORDER BY p.tipo, p.nombre`,
      [...periodo, ...filtro.parametros]
    );

    const productos = filas.map((fila) => {
      const p = Producto.desdeFila(fila);
      return {
        id: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        tipo: p.tipo,
        existencia: p.existencia,
        stockMinimo: p.stockMinimo,
        stockMaximo: p.stockMaximo,
        estado: p.estado,
        nivel: p.nivel,
        entradas: Number(fila.entradas),
        salidas: Number(fila.salidas),
        // Caso limite: una compra puede dejar la existencia sobre el maximo; se advierte aqui.
        sobreMaximo: p.existencia > p.stockMaximo
      };
    });
    return {
      generadoEn: fechas.aFechaHoraISO(new Date()),
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null, producto: filtros.producto ? Number(filtros.producto) : null, tipo: filtros.tipo ?? null },
      totales: {
        productos: productos.length,
        enAlerta: productos.filter((p) => p.nivel === 'rojo').length,
        sobreMaximo: productos.filter((p) => p.sobreMaximo).length,
        entradas: productos.reduce((s, p) => s + p.entradas, 0),
        salidas: productos.reduce((s, p) => s + p.salidas, 0)
      },
      productos
    };
  }

  // ================================================================ existencias y alertas de stock (RN-08, RN-09, FR-010, FR-011)
  /** Lee el producto bloqueando su fila hasta el fin de la transaccion. */
  async obtenerBloqueado(conexion, idProducto) {
    const [filas] = await conexion.execute('SELECT * FROM productos WHERE id_producto = ? FOR UPDATE', [idProducto]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.PRODUCTO.NO_EXISTE(idProducto));
    return Producto.desdeFila(filas[0]);
  }

  /** Productos con existencia <= minimo (FR-012). */
  async productosEnAlerta() {
    const filas = await db.ejecutar(
      `SELECT * FROM productos WHERE estado <> ? AND stock_actual <= stock_minimo ORDER BY (stock_actual - stock_minimo), nombre`,
      [R.ESTADO.INACTIVO]
    );
    return filas.map((f) => Producto.desdeFila(f));
  }
}

module.exports = new ProductoService();
