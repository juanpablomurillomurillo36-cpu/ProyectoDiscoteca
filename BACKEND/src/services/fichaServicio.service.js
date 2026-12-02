/**
 * services/fichaServicio.service.js
 * ---------------------------------------------------------------------
 * Servicios requeridos por cada ficha tecnica (spec 014, HU-97, FR-015, RN-25).
 * Tabla `ficha_servicio`: la ficha solo se completa con todos sus servicios registrados.
 */

const db = require('../config/database');
const { FichaServicio } = require('../models/FichaServicio');
const bitacora = require('./bitacora.service');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { BITACORA } = require('../utils/constants');
const fichaTecnicaService = () => require('./fichaTecnica.service'); // carga perezosa: fichaTecnica.service depende de este

class FichaServicioService {
  #bitacora(conexion, autor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion, entidad: BITACORA.ENTIDAD_FICHA, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  async guardar(conexion, idFicha, servicios) {
    await conexion.execute('DELETE FROM ficha_servicio WHERE id_ficha_tecnica = ?', [idFicha]);
    const filas = servicios
      .map((s) => new FichaServicio({ idFichaTecnica: idFicha, idServicio: s.idServicio, cantidad: s.cantidad, registrado: s.registrado }))
      .map((fs) => fs.aFilaBaseDatos());
    await conexion.execute(
      `INSERT INTO ficha_servicio (id_ficha_tecnica, id_servicio, cantidad_requerida, registrado) VALUES ${filas.map(() => '(?, ?, ?, ?)').join(', ')}`,
      filas.flatMap((f) => [f.id_ficha_tecnica, f.id_servicio, f.cantidad_requerida, f.registrado])
    );
  }

  async cargarEn(ficha, conexion = null) {
    const sql = `SELECT fs.id_servicio, s.nombre, fs.cantidad_requerida, fs.registrado FROM ficha_servicio fs INNER JOIN servicios s ON s.id_servicio = fs.id_servicio
                 WHERE fs.id_ficha_tecnica = ? ORDER BY s.nombre`;
    const filas = conexion ? (await conexion.execute(sql, [ficha.id]))[0] : await db.ejecutar(sql, [ficha.id]);
    return ficha.asignarServicios(filas.map((f) => ({ idServicio: f.id_servicio, servicio: f.nombre, cantidad: Number(f.cantidad_requerida), registrado: Number(f.registrado) === 1 })));
  }

  /** HU-97: marcar un servicio de la ficha como registrado (confirmado). */
  async registrar(id, idServicio, datos, autor) {
    const e = new ColectorErrores();
    e.exigirBooleano('registrado', datos?.registrado);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const ficha = await fichaTecnicaService().obtenerParaEditar(conexion, id);
      if (!ficha.esEditable()) throw AppError.reglaNegocio(MENSAJES.FICHA.NO_EDITABLE(ficha.estado));
      const item = ficha.servicios.find((s) => s.idServicio === idServicio);
      if (!item) throw AppError.noEncontrado(MENSAJES.FICHA.SERVICIO_NO_ESTA(idServicio));
      const servicio = new FichaServicio({ idFichaTecnica: id, idServicio, cantidad: item.cantidad, registrado: item.registrado });
      servicio.marcarRegistrado(datos.registrado);
      const f = servicio.aFilaBaseDatos();
      await conexion.execute('UPDATE ficha_servicio SET registrado = ? WHERE id_ficha_tecnica = ? AND id_servicio = ?', [f.registrado, f.id_ficha_tecnica, f.id_servicio]);
      await this.#bitacora(conexion, autor, BITACORA.REGISTRAR_SERVICIO, id, null, { idServicio, registrado: datos.registrado });
    });
    return fichaTecnicaService().obtenerDetalle(id);
  }
}

module.exports = new FichaServicioService();
