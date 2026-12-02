/**
 * services/categoriaEmpleado.service.js
 * ---------------------------------------------------------------------
 * Categorias de empleado (spec 011, HU-67..HU-70).
 * verificarAsignable() lo usa empleado.service al registrar o editar un empleado.
 */

const db = require('../config/database');
const { CategoriaEmpleado } = require('../models/CategoriaEmpleado');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADOS, BITACORA } = require('../utils/constants');

const COLUMNAS_CATEGORIA = 'ce.*, (SELECT COUNT(*) FROM empleados e WHERE e.id_categoria_empleado = ce.id_categoria_empleado) AS total_empleados';

class CategoriaEmpleadoService {
  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EMPLEADOS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  // ================================================================ categorias (HU-67..HU-70)
  #normalizar(datos) {
    const limpios = formato.soloCamposPermitidos(datos, ['nombre', 'descripcion', 'estado']);
    for (const [c, v] of Object.entries(limpios)) if (typeof v === 'string') limpios[c] = formato.limpiarTexto(v);
    return limpios;
  }

  #validar(datos, creando) {
    const e = new ColectorErrores();
    if (creando || Object.hasOwn(datos, 'nombre')) e.exigirTexto('nombre', datos.nombre, { minimo: 2, maximo: 50 });
    if (creando || Object.hasOwn(datos, 'descripcion')) e.exigirTexto('descripcion', datos.descripcion, { requerido: false, maximo: 200 });
    e.exigirValorDeLista('estado', datos.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
  }

  async #verificarNombre(nombre, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_categoria_empleado FROM categoria_empleado WHERE nombre = ? AND id_categoria_empleado <> ?', [nombre, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.CATEGORIA_EMPLEADO.DUPLICADA);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute('SELECT * FROM categoria_empleado WHERE id_categoria_empleado = ? FOR UPDATE', [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.CATEGORIA_EMPLEADO.NO_EXISTE(id));
    return CategoriaEmpleado.desdeFila(filas[0]);
  }

  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const categoria = new CategoriaEmpleado({ ...datos, fechaCreacion: new Date() });
    await db.conTransaccion(async (conexion) => {
      const f = categoria.aFilaBaseDatos();
      const [r] = await conexion.execute('INSERT INTO categoria_empleado (nombre, descripcion, estado, fecha_creacion) VALUES (?, ?, ?, ?)', [
        f.nombre,
        f.descripcion,
        f.estado,
        f.fecha_creacion
      ]);
      categoria.id = r.insertId;
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_CATEGORIA_EMPLEADO, categoria.id, null, categoria.aInstantanea());
    });
    return this.obtenerPorId(categoria.id);
  }

  /** HU-68: ?q (nombre o id), ?estado */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) filtro.agregar('(ce.nombre LIKE ? OR ce.id_categoria_empleado = ?)', patronLike(texto), formato.aEnteroONulo(texto) ?? 0);
    filtro.siHay(filtros.estado, 'ce.estado = ?');
    const pagina = await listarPaginado({ select: COLUMNAS_CATEGORIA, desde: 'categoria_empleado ce', filtro, orden: 'ce.nombre', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => CategoriaEmpleado.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS_CATEGORIA} FROM categoria_empleado ce WHERE ce.id_categoria_empleado = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CATEGORIA_EMPLEADO.NO_EXISTE(id));
    return CategoriaEmpleado.desdeFila(fila);
  }

  /** HU-69 · FR-003: nombre, descripcion y estado. */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['nombre', 'descripcion', 'estado']));
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const categoria = await this.#obtenerParaEditar(conexion, id);
      const anterior = categoria.aInstantanea();
      if (Object.hasOwn(datos, 'nombre')) categoria.nombre = datos.nombre;
      if (Object.hasOwn(datos, 'descripcion')) categoria.descripcion = datos.descripcion;
      if (Object.hasOwn(datos, 'estado')) categoria.cambiarEstado(datos.estado);
      categoria.marcarActualizado();
      const f = categoria.aFilaBaseDatos();
      await conexion.execute('UPDATE categoria_empleado SET nombre = ?, descripcion = ?, estado = ?, fecha_actualizacion = ? WHERE id_categoria_empleado = ?', [
        f.nombre,
        f.descripcion,
        f.estado,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_CATEGORIA_EMPLEADO, id, anterior, categoria.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-70 · FR-004 */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const categoria = await this.#obtenerParaEditar(conexion, id);
      const anterior = categoria.estado;
      if (anterior === datos.estado) throw AppError.reglaNegocio(MENSAJES.CATEGORIA_EMPLEADO.MISMO_ESTADO(anterior));
      categoria.cambiarEstado(datos.estado);
      categoria.marcarActualizado();
      const f = categoria.aFilaBaseDatos();
      await conexion.execute('UPDATE categoria_empleado SET estado = ?, fecha_actualizacion = ? WHERE id_categoria_empleado = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_CATEGORIA_EMPLEADO, id, { estado: anterior }, { estado: categoria.estado });
    });
    return this.obtenerPorId(id);
  }

  async verificarAsignable(idCategoria) {
    const fila = await db.obtenerUno('SELECT * FROM categoria_empleado WHERE id_categoria_empleado = ?', [idCategoria]);
    if (fila === null) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idCategoria', mensaje: MENSAJES.CATEGORIA_EMPLEADO.NO_EXISTE(idCategoria) }]);
    }
    if (!CategoriaEmpleado.desdeFila(fila).estaActiva()) {
      throw AppError.validacion(MENSAJES.CATEGORIA_EMPLEADO.INACTIVA, [{ campo: 'idCategoria', mensaje: MENSAJES.CATEGORIA_EMPLEADO.INACTIVA }]);
    }
  }
}

module.exports = new CategoriaEmpleadoService();
