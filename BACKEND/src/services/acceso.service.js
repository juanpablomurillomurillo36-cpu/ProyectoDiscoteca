/**
 * services/acceso.service.js
 * ---------------------------------------------------------------------
 * Bitacora de accesos (spec 003, HU-19, FR-003, FR-009). Tabla `accesos`.
 * registrar() se llama FUERA de cualquier transaccion: un intento fallido debe
 * quedar guardado aunque la peticion termine en error.
 */

const db = require('../config/database');
const { Acceso } = require('../models/Acceso');
const formato = require('../utils/formato');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { REGLAS_ACCESO } = require('../utils/constants');

class AccesoService {
  /**
   * Registra un intento (login, logout, registro, recuperar, restablecer).
   * Sin conexion usa el pool; con conexion queda dentro de la transaccion del llamador.
   */
  async registrar({ idUsuario = null, usuarioIngresado = null, tipoAccion, exitoso, contexto = {} }, conexion = null) {
    const acceso = new Acceso({
      idUsuario,
      usuarioIngresado,
      tipoAccion,
      exitoso,
      ip: contexto.ip ?? null,
      tipoDispositivo: Object.hasOwn(contexto, 'tipoDispositivo') ? contexto.tipoDispositivo : Acceso.tipoDispositivoDe(contexto.userAgent)
    });
    const f = acceso.aFilaBaseDatos();
    const ejecutar = conexion ? (sql, p) => conexion.execute(sql, p) : (sql, p) => db.ejecutar(sql, p);
    await ejecutar(
      `INSERT INTO accesos (id_usuario, usuario_ingresado, tipo_accion, fecha_hora, resultado, ip_origen, tipo_dispositivo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [f.id_usuario, f.usuario_ingresado, f.tipo_accion, f.fecha_hora, f.resultado, f.ip_origen, f.tipo_dispositivo]
    );
  }

  /** HU-19 · FR-009: ?desde&hasta&usuario&exitoso&tipo&page&limit */
  async listar(filtros = {}) {
    const errores = new ColectorErrores();
    errores.exigirRangoFechas(filtros.desde, filtros.hasta);
    errores.exigirValorDeLista('exitoso', filtros.exitoso, ['true', 'false'], { requerido: false });
    errores.exigirValorDeLista('tipo', filtros.tipo, Object.values(REGLAS_ACCESO.TIPO), { requerido: false });
    errores.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(a.fecha_hora) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(a.fecha_hora) <= ?');
    filtro.siHay(filtros.tipo, 'a.tipo_accion = ?');
    if (filtros.exitoso) {
      filtro.agregar('a.resultado = ?', filtros.exitoso === 'true' ? REGLAS_ACCESO.RESULTADO.EXITOSO : REGLAS_ACCESO.RESULTADO.FALLIDO);
    }
    const texto = formato.limpiarTexto(filtros.usuario);
    if (texto !== null) {
      const patron = patronLike(texto);
      filtro.agregar('(a.usuario_ingresado LIKE ? OR u.nombre_usuario LIKE ? OR a.id_usuario = ?)', patron, patron, formato.aEnteroONulo(texto) ?? 0);
    }

    const pagina = await listarPaginado({
      select: `a.id_acceso, a.id_usuario, a.usuario_ingresado, a.tipo_accion, a.fecha_hora, a.resultado, a.ip_origen,
               a.tipo_dispositivo, u.nombre_usuario`,
      desde: 'accesos a LEFT JOIN usuarios u ON u.id_usuario = a.id_usuario',
      filtro,
      orden: 'a.fecha_hora DESC, a.id_acceso DESC',
      query: filtros
    });
    return { ...pagina, datos: pagina.filas.map((fila) => Acceso.desdeFila(fila)) };
  }
}

module.exports = new AccesoService();
