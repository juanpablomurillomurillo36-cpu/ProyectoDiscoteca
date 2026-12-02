/**
 * services/intentoFallido.service.js
 * ---------------------------------------------------------------------
 * Intentos de ingreso denegados (spec 009, FR-007). Tabla `intentos_fallidos`.
 * registrar() se llama fuera de la transaccion del ingreso: queda guardado aunque la peticion falle.
 */

const db = require('../config/database');
const { Ingreso } = require('../models/Ingreso');
const { IntentoFallido } = require('../models/IntentoFallido');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado } = require('../utils/consulta');
const { REGLAS_INGRESO } = require('../utils/constants');

class IntentoFallidoService {
  async registrar(ident, motivo, idCliente, usuario, contexto) {
    const intento = new IntentoFallido({
      tokenLeido: ident.token,
      idCliente,
      motivo,
      metodo: ident.metodo,
      puerta: ident.puerta,
      tipoDispositivo: contexto.tipoDispositivo,
      nocheOperacion: Ingreso.nocheDe(),
      idUsuario: usuario.id
    });
    const f = intento.aFilaBaseDatos();
    const r = await db.ejecutar(
      `INSERT INTO intentos_fallidos (token_leido, id_cliente, motivo, metodo, puerta, tipo_dispositivo, noche_operacion, id_usuario, fecha_hora)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [f.token_leido, f.id_cliente, f.motivo, f.metodo, f.puerta, f.tipo_dispositivo, f.noche_operacion, f.id_usuario, f.fecha_hora]
    );
    intento.id = r.insertId;
  }

  /** GET /ingresos/intentos-fallidos: ?desde&hasta (noche), ?motivo, ?page&limit (FR-007). */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('motivo', filtros.motivo, Object.values(REGLAS_INGRESO.MOTIVO), { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'f.noche_operacion >= ?');
    filtro.siHay(filtros.hasta, 'f.noche_operacion <= ?');
    filtro.siHay(filtros.motivo, 'f.motivo = ?');
    const pagina = await listarPaginado({ select: 'f.*', desde: 'intentos_fallidos f', filtro, orden: 'f.fecha_hora DESC, f.id_intento DESC', query: filtros });
    return { ...pagina, datos: pagina.filas.map((fila) => IntentoFallido.desdeFila(fila)) };
  }
}

module.exports = new IntentoFallidoService();
