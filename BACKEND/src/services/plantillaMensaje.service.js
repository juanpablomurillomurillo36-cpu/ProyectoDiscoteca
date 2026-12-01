/**
 * services/plantillaMensaje.service.js
 * ---------------------------------------------------------------------
 * Plantillas de mensaje (spec 018, HU-129, FR-007, FR-008):
 * crear, editar, duplicar, eliminar (o inactivar si la usan campanas
 * programadas) y enviar una prueba al Telegram (o correo) de quien la edita.
 */

const db = require('../config/database');
const { PlantillaMensaje } = require('../models/PlantillaMensaje');
const bitacora = require('./bitacora.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADOS, REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');
const envioService = require('./envio.service');

class PlantillaService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_NOTIFICACIONES, accion, entidad: BITACORA.ENTIDAD_PLANTILLA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  #validar(datos, completo) {
    const e = new ColectorErrores();
    const req = { requerido: completo };
    if (completo || Object.hasOwn(datos, 'nombre')) e.exigirTexto('nombre', datos.nombre, { ...req, minimo: 3, maximo: 80 });
    if (completo || Object.hasOwn(datos, 'tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS_PLANTILLA, req);
    if (completo || Object.hasOwn(datos, 'titulo')) e.exigirTexto('titulo', datos.titulo, { ...req, minimo: 3, maximo: 120 });
    if (completo || Object.hasOwn(datos, 'cuerpo')) e.exigirTexto('cuerpo', datos.cuerpo, { ...req, minimo: 5, maximo: 3000 });
    if (Object.hasOwn(datos, 'estado')) e.exigirValorDeLista('estado', datos.estado, ESTADOS);
    for (const campo of ['titulo', 'cuerpo']) {
      const desconocidas = PlantillaMensaje.variablesDesconocidas(datos[campo]);
      if (typeof datos[campo] === 'string' && desconocidas.length > 0) e.agregar(campo, MENSAJES.PLANTILLA.VARIABLE_DESCONOCIDA(desconocidas, R.VARIABLES));
    }
    e.lanzarSiHay();
  }

  #limpiar(datos) {
    const limpio = { ...datos };
    for (const campo of ['nombre', 'titulo']) if (typeof limpio[campo] === 'string') limpio[campo] = formato.limpiarTexto(limpio[campo]);
    if (typeof limpio.cuerpo === 'string') limpio.cuerpo = limpio.cuerpo.trim();
    return limpio;
  }

  async #verificarNombre(nombre, idExcluido = null) {
    const fila = await db.obtenerUno('SELECT id_plantilla FROM plantillas_mensaje WHERE nombre = ? AND id_plantilla <> ?', [nombre, idExcluido ?? 0]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.PLANTILLA.NOMBRE_DUPLICADO);
  }

  async #insertar(conexion, plantilla, autor, accion = BITACORA.CREAR) {
    const f = plantilla.aFilaBaseDatos();
    const columnas = Object.keys(f);
    const [r] = await conexion.execute(`INSERT INTO plantillas_mensaje (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
    plantilla.id = r.insertId;
    await this.#bitacora(conexion, autor, accion, plantilla.id, null, plantilla.aInstantanea());
  }

  async obtenerPorId(id) {
    const plantilla = PlantillaMensaje.desdeFila(await db.obtenerUno('SELECT * FROM plantillas_mensaje WHERE id_plantilla = ?', [id]));
    if (plantilla === null) throw AppError.noEncontrado(MENSAJES.PLANTILLA.NO_EXISTE(id));
    return plantilla;
  }

  /** Para campanas y cumpleanos: activa y del tipo pedido (o general). */
  async utilizable(id, tipo, campo = 'idPlantilla') {
    const plantilla = PlantillaMensaje.desdeFila(await db.obtenerUno('SELECT * FROM plantillas_mensaje WHERE id_plantilla = ?', [id]));
    if (plantilla === null) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo, mensaje: MENSAJES.PLANTILLA.NO_EXISTE(id) }]);
    if (!plantilla.estaActiva()) throw AppError.reglaNegocio(MENSAJES.PLANTILLA.INACTIVA);
    if (plantilla.tipo !== tipo && plantilla.tipo !== 'general') throw AppError.reglaNegocio(MENSAJES.PLANTILLA.TIPO_DISTINTO(plantilla.tipo, tipo));
    return plantilla;
  }

  /** ?q (nombre), ?tipo, ?estado */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_PLANTILLA, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    const texto = formato.limpiarTexto(filtros.q);
    filtro.siHay(texto, 'p.nombre LIKE ?', patronLike(texto));
    filtro.siHay(filtros.tipo, 'p.tipo = ?');
    filtro.siHay(filtros.estado, 'p.estado = ?');
    const pagina = await listarPaginado({ select: 'p.*', desde: 'plantillas_mensaje p', filtro, orden: 'p.nombre', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => PlantillaMensaje.desdeFila(f)) };
  }

  /** HU-129 esc. 1 */
  async crear(datosCrudos, autor) {
    const datos = this.#limpiar(formato.soloCamposPermitidos(datosCrudos, PlantillaMensaje.CAMPOS_EDITABLES));
    this.#validar(datos, true);
    await this.#verificarNombre(datos.nombre);
    const plantilla = new PlantillaMensaje(datos);
    await db.conTransaccion((conexion) => this.#insertar(conexion, plantilla, autor));
    return this.obtenerPorId(plantilla.id);
  }

  async actualizar(id, datosCrudos, autor) {
    const datos = this.#limpiar(formato.soloCamposPermitidos(datosCrudos, PlantillaMensaje.CAMPOS_EDITABLES));
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(PlantillaMensaje.CAMPOS_EDITABLES));
    this.#validar(datos, false);
    if (Object.hasOwn(datos, 'nombre')) await this.#verificarNombre(datos.nombre, id);
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM plantillas_mensaje WHERE id_plantilla = ? FOR UPDATE', [id]);
      const plantilla = PlantillaMensaje.desdeFila(filas[0]);
      if (plantilla === null) throw AppError.noEncontrado(MENSAJES.PLANTILLA.NO_EXISTE(id));
      const anterior = plantilla.aInstantanea();
      plantilla.aplicarCambios(datos);
      const f = plantilla.aFilaBaseDatos();
      await conexion.execute('UPDATE plantillas_mensaje SET nombre = ?, tipo = ?, titulo = ?, cuerpo = ?, estado = ?, fecha_actualizacion = ? WHERE id_plantilla = ?', [
        f.nombre,
        f.tipo,
        f.titulo,
        f.cuerpo,
        f.estado,
        f.fecha_actualizacion,
        id
      ]);
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, id, anterior, plantilla.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** FR-007: copia con nombre «<nombre> (copia)», «(copia 2)»... */
  async duplicar(id, autor) {
    const original = await this.obtenerPorId(id);
    let nombre = MENSAJES.PLANTILLA.NOMBRE_COPIA(original.nombre, 1);
    for (let n = 2; (await db.obtenerUno('SELECT 1 AS si FROM plantillas_mensaje WHERE nombre = ?', [nombre])) !== null; n += 1) nombre = MENSAJES.PLANTILLA.NOMBRE_COPIA(original.nombre, n);
    const copia = original.duplicada(nombre.slice(0, 80));
    await db.conTransaccion((conexion) => this.#insertar(conexion, copia, autor, BITACORA.DUPLICAR));
    return this.obtenerPorId(copia.id);
  }

  /** HU-129 esc. 2: usada por campanas programadas o por el cumpleanos -> 409 (sugerir inactivar). */
  async eliminar(id, autor) {
    await db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM plantillas_mensaje WHERE id_plantilla = ? FOR UPDATE', [id]);
      const plantilla = PlantillaMensaje.desdeFila(filas[0]);
      if (plantilla === null) throw AppError.noEncontrado(MENSAJES.PLANTILLA.NO_EXISTE(id));
      const [uso] = await conexion.execute(
        `SELECT (SELECT COUNT(*) FROM campanas WHERE id_plantilla = ? AND estado IN ('programada', 'pausada', 'enviando'))
              + (SELECT COUNT(*) FROM config_cumpleanos WHERE id_plantilla = ?) AS n`,
        [id, id]
      );
      if (Number(uso[0].n) > 0) throw AppError.reglaNegocio(MENSAJES.PLANTILLA.EN_USO);
      await conexion.execute('DELETE FROM plantillas_mensaje WHERE id_plantilla = ?', [id]);
      await this.#bitacora(conexion, autor, BITACORA.ELIMINAR, id, plantilla.aInstantanea(), null);
    });
  }

  /** Valores de ejemplo para la prueba (FR-008). */
  async #valoresDePrueba(autor) {
    const conf = await db.obtenerUno('SELECT cupon, beneficio FROM config_cumpleanos WHERE id_config = 1');
    const ahora = new Date();
    return {
      nombre: String(autor.nombreCompleto ?? '').split(' ')[0] || 'Cliente',
      fecha: fechas.aFechaISO(ahora),
      hora: fechas.aHoraCorta(ahora),
      cupon: conf?.cupon ?? 'CUPON',
      beneficio: conf?.beneficio ?? 'un beneficio',
      evento: MENSAJES.PLANTILLA.EVENTO_DE_PRUEBA
    };
  }

  /** HU-129 esc. 1 · FR-008: al Telegram (o correo) de quien edita, con las variables reemplazadas. */
  async enviarPrueba(id, autor) {
    const plantilla = await this.obtenerPorId(id);
    const { titulo, cuerpo } = plantilla.renderizar(await this.#valoresDePrueba(autor));
    const chat = await db.obtenerUno("SELECT chat_id FROM vinculos_telegram WHERE tipo_titular = 'usuario' AND id_titular = ? AND estado = 'activo' ORDER BY vinculado_en DESC LIMIT 1", [autor.id]);
    const resultado = await notificador.entregar({ chatId: chat?.chat_id ?? null, email: autor.email, titulo: `[PRUEBA] ${titulo}`, cuerpo });
    await envioService.registrar({ tipo: R.TIPO_ENVIO.PRUEBA, asunto: titulo, resultado });
    if (resultado.estado !== R.ESTADO_ENVIO.ENVIADO) throw AppError.reglaNegocio(MENSAJES.PLANTILLA.PRUEBA_FALLIDA(resultado.motivo));
    return { canal: resultado.canal, titulo, cuerpo };
  }
}

module.exports = new PlantillaService();
