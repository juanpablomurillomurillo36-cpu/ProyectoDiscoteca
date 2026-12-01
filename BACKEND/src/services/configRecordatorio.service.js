/**
 * services/configRecordatorio.service.js
 * ---------------------------------------------------------------------
 * Antelacion y plantilla de los recordatorios por tipo de actividad
 * (spec 015, HU-105, FR-008, FR-009). Tabla `config_recordatorios`.
 */

const db = require('../config/database');
const { ConfigRecordatorio } = require('../models/ConfigRecordatorio');
const bitacora = require('./bitacora.service');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_AGENDA_EVENTO: R, BITACORA } = require('../utils/constants');

class ConfigRecordatorioService {
  // ---------------------------------------------------------------- recordatorios (HU-105)
  async obtener() {
    const filas = await db.ejecutar('SELECT * FROM config_recordatorios ORDER BY tipo');
    return R.TIPOS.map((tipo) => {
      const f = filas.find((x) => x.tipo === tipo);
      return { tipo, horasAntelacion: Number(f?.horas_antelacion ?? R.HORAS_ANTELACION_DEFECTO), plantilla: f?.plantilla ?? '{{titulo}} - {{fecha}} {{hora}}' };
    });
  }

  /** HU-105 esc. 2 · FR-008, FR-009: antelacion y plantilla por tipo. */
  async actualizar(datos, autor) {
    const e = new ColectorErrores();
    e.exigirLista('tipos', datos?.tipos, { minimo: 1 });
    (Array.isArray(datos?.tipos) ? datos.tipos : []).forEach((t, i) => {
      e.exigirValorDeLista(`tipos[${i}].tipo`, t?.tipo, R.TIPOS);
      e.exigirEntero(`tipos[${i}].horasAntelacion`, t?.horasAntelacion, { minimo: 1, maximo: 720 });
      e.exigirTexto(`tipos[${i}].plantilla`, t?.plantilla, { requerido: false, minimo: 5, maximo: 500 });
    });
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      for (const t of datos.tipos) {
        // plantilla null: se conserva la guardada (o la de defecto si el tipo es nuevo).
        const recordatorio = new ConfigRecordatorio({ tipo: t.tipo, horasAntelacion: t.horasAntelacion, plantilla: t.plantilla ?? null });
        const f = recordatorio.aFilaBaseDatos();
        await conexion.execute(
          `INSERT INTO config_recordatorios (tipo, horas_antelacion, plantilla, fecha_actualizacion) VALUES (?, ?, COALESCE(?, ?), ?)
           ON DUPLICATE KEY UPDATE horas_antelacion = VALUES(horas_antelacion), plantilla = COALESCE(?, plantilla), fecha_actualizacion = VALUES(fecha_actualizacion)`,
          [f.tipo, f.horas_antelacion, f.plantilla, ConfigRecordatorio.PLANTILLA_DEFECTO, f.fecha_actualizacion, f.plantilla]
        );
      }
      await bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_EVENTOS, accion: BITACORA.ACTUALIZAR, entidad: 'config_recordatorios', idEntidad: null, valorNuevo: { tipos: datos.tipos } });
    });
    return this.obtener();
  }
}

module.exports = new ConfigRecordatorioService();
