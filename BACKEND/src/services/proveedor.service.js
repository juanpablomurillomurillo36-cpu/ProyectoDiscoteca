/**
 * services/proveedor.service.js
 * ---------------------------------------------------------------------
 * Reglas de negocio de proveedores (spec 004):
 *  HU-20 registrar + documentos (FR-001, FR-002)
 *  HU-21 consultar              (FR-003)
 *  HU-22 actualizar             (FR-004)
 *  HU-23 cambiar estado         (FR-005, FR-006, RN-07)
 *  HU-24 reporte                (FR-007)
 * HistorialProveedor = bitacora con entidad 'proveedor' (valores anterior y
 * nuevo de los campos cambiados + nota).
 */

const db = require('../config/database');
const { Proveedor } = require('../models/Proveedor');
const { DocumentoProveedor } = require('../models/DocumentoProveedor');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_PROVEEDOR: R, BITACORA } = require('../utils/constants');

const COLUMNAS = `p.id_proveedor, p.tipo_documento, p.nit, p.nombre, p.direccion, p.nombre_contacto, p.telefono, p.email,
  p.tipo_producto, p.estado, p.fecha_creacion, p.fecha_actualizacion`;

class ProveedorService {
  #ordenes = {
    razonSocial: 'p.nombre ASC',
    '-razonSocial': 'p.nombre DESC',
    fechaCreacion: 'p.fecha_creacion ASC, p.id_proveedor ASC',
    '-fechaCreacion': 'p.fecha_creacion DESC, p.id_proveedor DESC',
    estado: 'p.estado ASC, p.nombre ASC',
    '-estado': 'p.estado DESC, p.nombre ASC'
  };

  // ---------------------------------------------------------------- privados
  #normalizar(datosCrudos) {
    const datos = formato.soloCamposPermitidos(datosCrudos, Proveedor.CAMPOS_EDITABLES);
    for (const [campo, valor] of Object.entries(datos)) {
      if (typeof valor === 'string') datos[campo] = formato.limpiarTexto(valor);
    }
    if (typeof datos.correo === 'string') datos.correo = datos.correo.toLowerCase();
    if (typeof datos.tipoDocumento === 'string') datos.tipoDocumento = datos.tipoDocumento.toUpperCase();
    return datos;
  }

  /** Validaciones HU-20 (todas al crear; solo las enviadas al actualizar). */
  #validar(datos, creando) {
    const e = new ColectorErrores();
    const hay = (campo) => creando || Object.hasOwn(datos, campo);
    if (hay('tipoDocumento')) e.exigirValorDeLista('tipoDocumento', datos.tipoDocumento, R.TIPOS_DOCUMENTO);
    if (hay('numeroDocumento')) {
      e.exigirTexto('numeroDocumento', datos.numeroDocumento, { minimo: 5, maximo: 15, patron: R.PATRON_DOCUMENTO, ejemplo: '900123456-1' });
    }
    if (hay('razonSocial')) e.exigirTexto('razonSocial', datos.razonSocial, { minimo: 3, maximo: 100 });
    if (hay('direccion')) e.exigirTexto('direccion', datos.direccion, { maximo: 120 });
    if (hay('nombreContacto')) e.exigirTexto('nombreContacto', datos.nombreContacto, { minimo: 3, maximo: 80 });
    if (hay('telefono')) e.exigirTexto('telefono', datos.telefono, { patron: R.PATRON_TELEFONO, ejemplo: '10 digitos' });
    if (hay('correo')) e.exigirEmail('correo', datos.correo, { maximo: 100 });
    if (hay('tipoProducto')) e.exigirTexto('tipoProducto', datos.tipoProducto, { minimo: 3, maximo: 60 });
    e.lanzarSiHay(creando ? 'No se pudo registrar el proveedor porque hay datos invalidos.' : 'No se pudo actualizar el proveedor porque hay datos invalidos.');
  }

  async #verificarDocumentoDisponible(numeroDocumento, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_proveedor FROM proveedores WHERE nit = ? AND id_proveedor <> ?', [numeroDocumento, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.PROVEEDOR.DUPLICADO);
  }

  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM proveedores p WHERE p.id_proveedor = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.PROVEEDOR.NO_EXISTE(id));
    return Proveedor.desdeFila(filas[0]);
  }

  // ---------------------------------------------------------------- publicos
  /** HU-20 · FR-001 */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    this.#validar(datos, true);
    await this.#verificarDocumentoDisponible(datos.numeroDocumento);

    const proveedor = Proveedor.desdeJSON(datos);
    await db.conTransaccion(async (conexion) => {
      const f = proveedor.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO proveedores (tipo_documento, nit, nombre, direccion, nombre_contacto, telefono, email, tipo_producto, estado, fecha_creacion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [f.tipo_documento, f.nit, f.nombre, f.direccion, f.nombre_contacto, f.telefono, f.email, f.tipo_producto, f.estado, f.fecha_creacion]
      );
      proveedor.id = r.insertId;
      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_PROVEEDORES,
        accion: BITACORA.CREAR,
        entidad: BITACORA.ENTIDAD_PROVEEDOR,
        idEntidad: proveedor.id,
        valorNuevo: proveedor.aInstantanea()
      });
    });
    return this.obtenerPorId(proveedor.id);
  }

  /** HU-21 · FR-003: ?q (nombre o id), ?estado, ?tipo (tipo de producto), ?sort, ?page, ?limit */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'razonSocial';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.lanzarSiHay();

    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      filtro.agregar('(p.nombre LIKE ? OR p.nit LIKE ? OR p.id_proveedor = ?)', patronLike(texto), patronLike(texto), formato.aEnteroONulo(texto) ?? 0);
    }
    filtro.siHay(filtros.estado, 'p.estado = ?');
    const tipo = formato.limpiarTexto(filtros.tipo);
    filtro.siHay(tipo, 'p.tipo_producto LIKE ?', patronLike(tipo));

    const pagina = await listarPaginado({ select: COLUMNAS, desde: 'proveedores p', filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Proveedor.desdeFila(f)), busqueda: texto };
  }

  /** HU-21 esc. 2: detalle con documentos e historial. */
  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM proveedores p WHERE p.id_proveedor = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.PROVEEDOR.NO_EXISTE(id));
    const documentos = await db.ejecutar('SELECT * FROM documentos_proveedor WHERE id_proveedor = ? ORDER BY fecha_carga DESC, id_documento DESC', [id]);
    const historial = await bitacora.listarPorEntidad(BITACORA.ENTIDAD_PROVEEDOR, id);
    return Proveedor.desdeFila(fila)
      .asignarDocumentos(documentos.map((d) => DocumentoProveedor.desdeFila(d)))
      .asignarHistorial(historial);
  }

  /** HU-22 · FR-004: cada cambio queda en el historial con usuario, fecha y hora. */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Proveedor.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'numeroDocumento')) await this.#verificarDocumentoDisponible(datos.numeroDocumento, id);

    await db.conTransaccion(async (conexion) => {
      const proveedor = await this.obtenerParaEditar(conexion, id);
      const anterior = proveedor.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) proveedor[campo] = valor;
      proveedor.marcarActualizado();

      const f = proveedor.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE proveedores SET tipo_documento = ?, nit = ?, nombre = ?, direccion = ?, nombre_contacto = ?, telefono = ?, email = ?,
                tipo_producto = ?, fecha_actualizacion = ? WHERE id_proveedor = ?`,
        [f.tipo_documento, f.nit, f.nombre, f.direccion, f.nombre_contacto, f.telefono, f.email, f.tipo_producto, f.fecha_actualizacion, id]
      );

      const nuevo = proveedor.aInstantanea();
      const cambiados = Object.keys(datos).filter((campo) => anterior[campo] !== nuevo[campo]);
      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_PROVEEDORES,
        accion: BITACORA.ACTUALIZAR,
        entidad: BITACORA.ENTIDAD_PROVEEDOR,
        idEntidad: id,
        valorAnterior: Object.fromEntries(cambiados.map((c) => [c, anterior[c]])),
        valorNuevo: Object.fromEntries(cambiados.map((c) => [c, nuevo[c]]))
      });
    });
    return this.obtenerPorId(id);
  }

  /** HU-23 · FR-005, RN-07: nota obligatoria. */
  async cambiarEstado(id, datosCrudos, autor) {
    const nota = typeof datosCrudos?.nota === 'string' ? formato.limpiarTexto(datosCrudos.nota) : datosCrudos?.nota;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datosCrudos?.estado, R.ESTADOS);
    if (nota === null || nota === undefined || nota === '') e.agregar('nota', MENSAJES.PROVEEDOR.NOTA_REQUERIDA);
    else e.exigirTexto('nota', nota, { minimo: 5, maximo: 200 });
    e.lanzarSiHay();

    await db.conTransaccion(async (conexion) => {
      const proveedor = await this.obtenerParaEditar(conexion, id);
      const anterior = proveedor.estado;
      if (anterior === datosCrudos.estado) throw AppError.reglaNegocio(MENSAJES.PROVEEDOR.MISMO_ESTADO(anterior));
      proveedor.cambiarEstado(datosCrudos.estado);
      proveedor.marcarActualizado();
      const f = proveedor.aFilaBaseDatos();
      await conexion.execute('UPDATE proveedores SET estado = ?, fecha_actualizacion = ? WHERE id_proveedor = ?', [f.estado, f.fecha_actualizacion, id]);
      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_PROVEEDORES,
        accion: BITACORA.CAMBIAR_ESTADO,
        entidad: BITACORA.ENTIDAD_PROVEEDOR,
        idEntidad: id,
        valorAnterior: { estado: anterior },
        valorNuevo: { estado: proveedor.estado, nota }
      });
    });
    return this.obtenerPorId(id);
  }

  /**
   * FR-006 / RN-07: la usa la spec 006 al registrar una compra.
   * Bloquea la fila del proveedor dentro de la transaccion de la compra.
   */
  async verificarDisponibleParaCompra(conexion, idProveedor) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM proveedores p WHERE p.id_proveedor = ? FOR SHARE`, [idProveedor]);
    if (filas.length === 0) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idProveedor', mensaje: MENSAJES.PROVEEDOR.NO_EXISTE(idProveedor) }]);
    }
    const proveedor = Proveedor.desdeFila(filas[0]);
    if (!proveedor.puedeRecibirCompras()) throw AppError.reglaNegocio(MENSAJES.PROVEEDOR.NO_DISPONIBLE);
    return proveedor;
  }

  /** HU-24 · FR-007: ?estado&nombre&desde&hasta (fecha de registro) */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.estado, 'p.estado = ?');
    const nombre = formato.limpiarTexto(filtros.nombre);
    filtro.siHay(nombre, 'p.nombre LIKE ?', patronLike(nombre));
    filtro.siHay(filtros.desde, 'DATE(p.fecha_creacion) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(p.fecha_creacion) <= ?');

    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM proveedores p ${filtro.where} ORDER BY p.nombre`, filtro.parametros);
    const proveedores = filas.map((f) => Proveedor.desdeFila(f));
    const porEstado = Object.fromEntries(R.ESTADOS.map((estado) => [estado, proveedores.filter((p) => p.estado === estado).length]));
    return {
      filtros: { estado: filtros.estado ?? null, nombre, desde: filtros.desde ?? null, hasta: filtros.hasta ?? null },
      total: proveedores.length,
      totalesPorEstado: porEstado,
      proveedores: proveedores.map((p) => ({
        id: p.id,
        razonSocial: p.razonSocial,
        tipoDocumento: p.tipoDocumento,
        numeroDocumento: p.numeroDocumento,
        nombreContacto: p.nombreContacto,
        telefono: p.telefono,
        correo: p.correo,
        fechaCreacion: p.fechaCreacion,
        estado: p.estado
      }))
    };
  }
}

module.exports = new ProveedorService();
