/**
 * services/categoriaCliente.service.js
 * ---------------------------------------------------------------------
 * Categorias de clientes (spec 007): HU-38 a HU-41 (FR-001..FR-004, RN-12).
 */

const db = require('../config/database');
const { CategoriaCliente } = require('../models/CategoriaCliente');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADOS, REGLAS_CLIENTE: R, BITACORA } = require('../utils/constants');

const COLUMNAS = `cc.*, (SELECT COUNT(*) FROM clientes c WHERE c.id_categoria_cliente = cc.id_categoria_cliente) AS total_clientes`;

class CategoriaClienteService {
  #ordenes = {
    nombre: 'cc.nombre ASC',
    '-nombre': 'cc.nombre DESC',
    fechaCreacion: 'cc.fecha_creacion ASC, cc.id_categoria_cliente ASC',
    '-fechaCreacion': 'cc.fecha_creacion DESC, cc.id_categoria_cliente DESC'
  };

  #normalizar(datos) {
    const limpios = formato.soloCamposPermitidos(datos, ['nombre', 'descripcion']);
    for (const [campo, valor] of Object.entries(limpios)) if (typeof valor === 'string') limpios[campo] = formato.limpiarTexto(valor);
    return limpios;
  }

  #validar(datos, creando) {
    const e = new ColectorErrores();
    if (creando || Object.hasOwn(datos, 'nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 3, maximo: 50 });
    if (creando || Object.hasOwn(datos, 'descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 200 });
    e.lanzarSiHay();
  }

  async #verificarNombre(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_categoria_cliente FROM categoria_cliente WHERE nombre = ? AND id_categoria_cliente <> ?', [nombre, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.CATEGORIA_CLIENTE.DUPLICADA);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute('SELECT * FROM categoria_cliente WHERE id_categoria_cliente = ? FOR UPDATE', [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.CATEGORIA_CLIENTE.NO_EXISTE(id));
    return CategoriaCliente.desdeFila(filas[0]);
  }

  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_CLIENTES,
      accion,
      entidad: BITACORA.ENTIDAD_CATEGORIA_CLIENTE,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  /** HU-38 · FR-001 */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const categoria = new CategoriaCliente({ ...datos, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      const f = categoria.aFilaBaseDatos();
      const [r] = await conexion.execute('INSERT INTO categoria_cliente (nombre, descripcion, estado, fecha_creacion) VALUES (?, ?, ?, ?)', [
        f.nombre,
        f.descripcion,
        f.estado,
        f.fecha_creacion
      ]);
      categoria.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, categoria.id, null, categoria.aInstantanea());
    });
    return this.obtenerPorId(categoria.id);
  }

  /** HU-39 · FR-002: ?q, ?estado, ?sort (nombre o fecha) */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES_CATEGORIA);
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    filtro.siHay(texto, 'cc.nombre LIKE ?', patronLike(texto));
    filtro.siHay(filtros.estado, 'cc.estado = ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: 'categoria_cliente cc', filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => CategoriaCliente.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM categoria_cliente cc WHERE cc.id_categoria_cliente = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CATEGORIA_CLIENTE.NO_EXISTE(id));
    return CategoriaCliente.desdeFila(fila);
  }

  /** HU-40 · FR-003 */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['nombre', 'descripcion']));
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const categoria = await this.#obtenerParaEditar(conexion, id);
      const anterior = categoria.aInstantanea();
      if (Object.hasOwn(datos, 'nombre')) categoria.nombre = datos.nombre;
      if (Object.hasOwn(datos, 'descripcion')) categoria.descripcion = datos.descripcion;
      categoria.marcarActualizado();
      const f = categoria.aFilaBaseDatos();
      await conexion.execute('UPDATE categoria_cliente SET nombre = ?, descripcion = ?, fecha_actualizacion = ? WHERE id_categoria_cliente = ?', [
        f.nombre,
        f.descripcion,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, categoria.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-41 · FR-004: reversible. DELETE la usa para inactivar. */
  async cambiarEstado(id, estado, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', estado, ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const categoria = await this.#obtenerParaEditar(conexion, id);
      const anterior = categoria.estado;
      if (anterior === estado) throw AppError.reglaNegocio(MENSAJES.CATEGORIA_CLIENTE.MISMO_ESTADO(estado));
      categoria.cambiarEstado(estado);
      categoria.marcarActualizado();
      const f = categoria.aFilaBaseDatos();
      await conexion.execute('UPDATE categoria_cliente SET estado = ?, fecha_actualizacion = ? WHERE id_categoria_cliente = ?', [
        f.estado,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado });
    });
    return this.obtenerPorId(id);
  }

  /** RN-12: la categoria debe existir y estar activa para asignarle clientes. */
  async verificarAsignable(idCategoria) {
    const fila = await db.obtenerUno('SELECT * FROM categoria_cliente WHERE id_categoria_cliente = ?', [idCategoria]);
    if (fila === null) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idCategoria', mensaje: MENSAJES.CATEGORIA_CLIENTE.NO_EXISTE(idCategoria) }]);
    }
    const categoria = CategoriaCliente.desdeFila(fila);
    if (!categoria.estaActiva()) {
      throw AppError.validacion(MENSAJES.CATEGORIA_CLIENTE.INACTIVA, [{ campo: 'idCategoria', mensaje: MENSAJES.CATEGORIA_CLIENTE.INACTIVA }]);
    }
    return categoria;
  }

  /** Categoria que se asigna en el registro en linea (HU-47). */
  async porDefecto() {
    const fila =
      (await db.obtenerUno("SELECT * FROM categoria_cliente WHERE nombre = ? AND estado = 'activo'", [R.CATEGORIA_POR_DEFECTO])) ??
      (await db.obtenerUno("SELECT * FROM categoria_cliente WHERE estado = 'activo' ORDER BY id_categoria_cliente LIMIT 1"));
    if (fila === null) throw AppError.reglaNegocio(MENSAJES.CATEGORIA_CLIENTE.INACTIVA);
    return CategoriaCliente.desdeFila(fila);
  }
}

module.exports = new CategoriaClienteService();
