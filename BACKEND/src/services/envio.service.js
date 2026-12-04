/**
 * services/envio.service.js
 * ---------------------------------------------------------------------
 * Monitor de envios de notificaciones (spec 018, HU-130, FR-009). Tabla `envios`.
 * Cada envio lo registra utils/notificador al entregar por Telegram o por correo.
 */

const db = require('../config/database');
const { Envio } = require('../models/Envio');
const notificador = require('../utils/notificador');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado } = require('../utils/consulta');
const { REGLAS_NOTIFICACION: R } = require('../utils/constants');

const { ESTADO_ENVIO } = R;

class EnvioService {
  /**
   * FR-002 / FR-009: guarda cada entrega (Telegram, correo, fallida u omitida).
   * Un error al registrar no interrumpe el envio: se informa en la consola.
   */
  async registrar({ idCampana = null, tipo, idCliente = null, asunto = null, resultado }) {
    try {
      const envio = Envio.desdeResultado({ idCampana, tipo, idCliente, asunto, resultado });
      const fila = envio.aFilaBaseDatos();
      const r = await db.ejecutar(
        'INSERT INTO envios (id_campana, tipo, id_cliente, destino, canal, id_mensaje_telegram, estado, motivo, asunto, fecha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [fila.id_campana, fila.tipo, fila.id_cliente, fila.destino, fila.canal, fila.id_mensaje_telegram, fila.estado, fila.motivo, fila.asunto, fila.fecha]
      );
      envio.id = r.insertId;
      return envio;
    } catch (error) {
      console.error('[ENVIOS] No se pudo registrar el envio:', error.message);
      return null;
    }
  }

  /**
   * GET /telegram/envios · 022 HU-154: historial de entregas, por defecto solo del canal Telegram.
   * ?canal (telegram | correo) &estado &tipo &desde &hasta &page &limit
   */
  async listar(filtros = {}) {
    const canal = filtros.canal ?? R.CANAL.TELEGRAM;
    const e = new ColectorErrores();
    e.exigirValorDeLista('canal', canal, Object.values(R.CANAL));
    e.exigirValorDeLista('estado', filtros.estado, Object.values(ESTADO_ENVIO), { requerido: false });
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ENVIO, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.agregar('e.canal = ?', canal);
    filtro.siHay(filtros.estado, 'e.estado = ?');
    filtro.siHay(filtros.tipo, 'e.tipo = ?');
    filtro.siHay(filtros.desde, 'DATE(e.fecha) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(e.fecha) <= ?');
    const pagina = await listarPaginado({
      select: "e.*, CONCAT(c.primer_nombre, ' ', c.primer_apellido) AS nombre_cliente",
      desde: 'envios e LEFT JOIN clientes c ON c.id_cliente = e.id_cliente',
      filtro,
      orden: 'e.fecha DESC, e.id_envio DESC',
      query: filtros
    });
    return { ...pagina, datos: pagina.filas.map((fila) => Envio.desdeFila(fila)) };
  }

  /** HU-130 · FR-009: ?tipo&desde&hasta (fecha del envio). */
  async metricas(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ENVIO, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.tipo, 'e.tipo = ?');
    filtro.siHay(filtros.desde, 'DATE(e.fecha) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(e.fecha) <= ?');
    const filas = await db.ejecutar(
      `SELECT e.id_campana, k.titulo, e.tipo, e.estado, e.canal, COUNT(*) AS n FROM envios e LEFT JOIN campanas k ON k.id_campana = e.id_campana
       ${filtro.where} GROUP BY e.id_campana, k.titulo, e.tipo, e.estado, e.canal ORDER BY e.id_campana`,
      filtro.parametros
    );
    const motivos = await db.ejecutar(
      `SELECT e.id_campana, e.tipo, e.motivo, COUNT(*) AS n FROM envios e ${filtro.where} ${filtro.where ? 'AND' : 'WHERE'} e.estado = 'fallido' GROUP BY e.id_campana, e.tipo, e.motivo`,
      filtro.parametros
    );
    const grupos = new Map();
    const vacio = () => ({ enviadosTelegram: 0, enviadosCorreo: 0, fallidos: 0, omitidos: 0, motivosFallo: [] });
    for (const f of filas) {
      const clave = f.id_campana === null ? `tipo:${f.tipo}` : `campana:${f.id_campana}`;
      if (!grupos.has(clave)) grupos.set(clave, { idCampana: f.id_campana, titulo: f.titulo ?? MENSAJES.CAMPANA.SIN_CAMPANA(f.tipo), tipo: f.tipo, ...vacio() });
      const g = grupos.get(clave);
      const n = Number(f.n);
      if (f.estado === ESTADO_ENVIO.ENVIADO) g[f.canal === R.CANAL.TELEGRAM ? 'enviadosTelegram' : 'enviadosCorreo'] += n;
      else if (f.estado === ESTADO_ENVIO.FALLIDO) g.fallidos += n;
      else if (f.estado === ESTADO_ENVIO.OMITIDO) g.omitidos += n;
    }
    for (const m of motivos) {
      const g = grupos.get(m.id_campana === null ? `tipo:${m.tipo}` : `campana:${m.id_campana}`);
      if (g) g.motivosFallo.push({ motivo: m.motivo, cantidad: Number(m.n) });
    }
    const porCampana = [...grupos.values()];
    const totales = porCampana.reduce((t, g) => ({ enviadosTelegram: t.enviadosTelegram + g.enviadosTelegram, enviadosCorreo: t.enviadosCorreo + g.enviadosCorreo, fallidos: t.fallidos + g.fallidos, omitidos: t.omitidos + g.omitidos }), {
      enviadosTelegram: 0,
      enviadosCorreo: 0,
      fallidos: 0,
      omitidos: 0
    });
    return { telegramConfigurado: notificador.telegramConfigurado, aviso: notificador.telegramConfigurado ? null : MENSAJES.TELEGRAM.SIN_CONFIGURAR, totales, porCampana };
  }
}

module.exports = new EnvioService();
