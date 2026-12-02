/**
 * services/bitacora.service.js
 * ---------------------------------------------------------------------
 * Auditoria transversal (RNF-SEG-07). registrar() recibe la conexion de
 * la transaccion en curso: si la operacion se revierte, el registro de
 * bitacora tambien (nunca queda auditado algo que no ocurrio).
 */

const db = require('../config/database');
const { Bitacora } = require('../models/Bitacora');
const usuarioService = () => require('./usuario.service'); // carga perezosa: usuario.service depende de este
const { BITACORA } = require('../utils/constants');

class BitacoraService {
  /**
   * @param {import('mysql2/promise').PoolConnection} conexion
   * @param {{ idUsuario, modulo, accion, entidad, idEntidad, valorAnterior?, valorNuevo? }} datos
   */
  async registrar(conexion, { idUsuario, modulo, accion, entidad, idEntidad, valorAnterior = null, valorNuevo = null }) {
    const registro = new Bitacora(null, idUsuario, new Date(), modulo, accion, entidad, idEntidad, valorAnterior, valorNuevo);
    const fila = registro.aFilaBaseDatos();

    const [resultado] = await conexion.execute(
      `INSERT INTO bitacora
         (id_usuario, fecha_hora, modulo, accion, entidad, id_entidad, valor_anterior, valor_nuevo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fila.id_usuario,
        fila.fecha_hora,
        fila.modulo,
        fila.accion,
        fila.entidad,
        fila.id_entidad,
        fila.valor_anterior,
        fila.valor_nuevo
      ]
    );
    registro.id = resultado.insertId;
    return registro;
  }

  /** Historial de una entidad, del mas reciente al mas antiguo. */
  async listarPorEntidad(entidad, idEntidad) {
    const filas = await db.ejecutar(
      `SELECT id_bitacora, id_usuario, fecha_hora, modulo, accion, entidad, id_entidad, valor_anterior, valor_nuevo
       FROM bitacora
       WHERE entidad = ? AND id_entidad = ?
       ORDER BY id_bitacora DESC`,
      [entidad, idEntidad]
    );
    return filas.map((fila) => Bitacora.desdeFila(fila));
  }

  /** HU-13 esc. 1 (002): historial de cambios de un usuario (404 si no existe). */
  async historialUsuario(idUsuario) {
    await usuarioService().obtenerPorId(idUsuario);
    return this.listarPorEntidad(BITACORA.ENTIDAD_USUARIO, idUsuario);
  }
}

module.exports = new BitacoraService();
