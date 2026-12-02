/**
 * services/configAforo.service.js
 * ---------------------------------------------------------------------
 * Aforo maximo y umbral de alerta (spec 009, HU-61, FR-012). Tabla `config_aforo` (una fila).
 * leer(conexion, true) bloquea la fila: serializa las entradas simultaneas (SC-002).
 */

const db = require('../config/database');
const { ConfigAforo } = require('../models/ConfigAforo');
const bitacora = require('./bitacora.service');
const fechas = require('../utils/fechas');
const { ColectorErrores } = require('../utils/validadores');
const { BITACORA } = require('../utils/constants');

class ConfigAforoService {
  async leer(conexion = null, bloquear = false) {
    const sql = `SELECT * FROM config_aforo WHERE id_config = 1 ${bloquear ? 'FOR UPDATE' : ''}`;
    const fila = conexion ? (await conexion.execute(sql))[0][0] : await db.obtenerUno(sql);
    return ConfigAforo.desdeFila(fila);
  }

  async obtener() {
    const c = await this.leer();
    return { aforoMaximo: c.aforoMaximo, umbralAlerta: c.umbralAlerta, fechaActualizacion: fechas.aFechaHoraISO(c.fechaActualizacion) };
  }

  /** HU-61 · FR-012 */
  async actualizar(datos, usuario) {
    const e = new ColectorErrores();
    e.exigirEntero('aforoMaximo', datos?.aforoMaximo, { minimo: 1, maximo: 100000 });
    e.exigirEntero('umbralAlerta', datos?.umbralAlerta, { requerido: false, minimo: 1, maximo: 100 });
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const config = await this.leer(conexion, true);
      const anterior = config.aInstantanea();
      config.actualizar({ aforoMaximo: datos.aforoMaximo, umbralAlerta: datos.umbralAlerta });
      const f = config.aFilaBaseDatos();
      await conexion.execute(
        `INSERT INTO config_aforo (id_config, aforo_maximo, umbral_alerta, fecha_actualizacion) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE aforo_maximo = VALUES(aforo_maximo), umbral_alerta = VALUES(umbral_alerta), fecha_actualizacion = VALUES(fecha_actualizacion)`,
        [f.id_config, f.aforo_maximo, f.umbral_alerta, f.fecha_actualizacion]
      );
      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_INGRESOS,
        accion: BITACORA.ACTUALIZAR,
        entidad: BITACORA.ENTIDAD_CONFIG_AFORO,
        idEntidad: f.id_config,
        valorAnterior: anterior,
        valorNuevo: config.aInstantanea()
      });
    });
    return this.obtener();
  }
}

module.exports = new ConfigAforoService();
