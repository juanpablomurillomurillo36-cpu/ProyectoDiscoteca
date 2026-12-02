/**
 * services/configAlertasStock.service.js
 * ---------------------------------------------------------------------
 * Alertas de stock minimo (spec 005, HU-32, FR-010, FR-011). Tabla `config_alertas_stock`.
 * notificarAlertas() avisa de inmediato (despues del COMMIT) si la frecuencia es inmediata;
 * enviarResumenSiCorresponde() lo llama el programador de index.js cada hora.
 */

const db = require('../config/database');
const { Producto } = require('../models/Producto');
const { ConfigAlertasStock } = require('../models/ConfigAlertasStock');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_PRODUCTO: R, BITACORA } = require('../utils/constants');
const notificador = require('../utils/notificador');
const productoService = () => require('./producto.service'); // carga perezosa: producto.service depende de este

const DIA = 24 * 60 * 60 * 1000;

class ConfigAlertasStockService {
  async #leerConfiguracion() {
    return ConfigAlertasStock.desdeFila(await db.obtenerUno('SELECT * FROM config_alertas_stock WHERE id_config = 1'));
  }

  async #enviarCorreo(config, productos) {
    const resumen = productos.map((p) => (p instanceof Producto ? p.aResumen() : p));
    return notificador.enviar({
      para: config.correos,
      asunto: MENSAJES.PRODUCTO.CORREO_ASUNTO(resumen.length),
      texto: resumen.map((p) => MENSAJES.PRODUCTO.CORREO_LINEA(p)).join('\n')
    });
  }

  /** HU-32 esc. 1: frecuencia inmediata. Se llama DESPUES del commit; nunca lanza. */
  async notificarAlertas(productos) {
    try {
      const lista = (productos ?? []).filter(Boolean);
      if (lista.length === 0) return false;
      const config = await this.#leerConfiguracion();
      if (!config.activa || config.frecuencia !== 'inmediata') return false;
      return await this.#enviarCorreo(config, lista);
    } catch (error) {
      console.error('[ALERTAS] No se pudo enviar la alerta de stock:', error.message);
      return false;
    }
  }

  /**
   * HU-32 esc. 2: un solo correo por periodo con todos los productos en alerta.
   * Lo llama el programador de src/index.js cada hora (o a mano con forzar).
   */
  async enviarResumenSiCorresponde({ forzar = false } = {}) {
    const config = await this.#leerConfiguracion();
    if (!config.activa || config.frecuencia === 'inmediata') return { enviado: false, productos: 0 };
    const periodo = config.frecuencia === 'semanal' ? 7 * DIA : DIA;
    const vencido = config.ultimoEnvio === null || Date.now() - new Date(config.ultimoEnvio).getTime() >= periodo;
    if (!forzar && !vencido) return { enviado: false, productos: 0 };

    const productos = await productoService().productosEnAlerta();
    if (productos.length > 0) await this.#enviarCorreo(config, productos);
    config.registrarEnvio();
    const f = config.aFilaBaseDatos();
    await db.ejecutar('UPDATE config_alertas_stock SET ultimo_envio = ? WHERE id_config = ?', [f.ultimo_envio, f.id_config]);
    return { enviado: productos.length > 0, productos: productos.length };
  }

  async obtenerConfiguracion() {
    const c = await this.#leerConfiguracion();
    return {
      correos: c.correos,
      frecuencia: c.frecuencia,
      activa: c.activa,
      ultimoEnvio: fechas.aFechaHoraISO(c.ultimoEnvio),
      fechaActualizacion: fechas.aFechaHoraISO(c.fechaActualizacion)
    };
  }

  /** HU-32 esc. 3 · FR-011: valida el formato de cada correo. */
  async actualizarConfiguracion(datos, autor) {
    const e = new ColectorErrores();
    e.exigirLista('correos', datos?.correos, { minimo: 1 });
    if (Array.isArray(datos?.correos)) {
      datos.correos.forEach((correo, i) => {
        const c = new ColectorErrores().exigirEmail(`correos[${i}]`, typeof correo === 'string' ? correo.trim() : correo);
        if (!c.esValido) e.agregar(`correos[${i}]`, MENSAJES.CONFIG_ALERTAS.CORREO_INVALIDO(correo));
      });
    }
    e.exigirValorDeLista('frecuencia', datos?.frecuencia, R.FRECUENCIAS);
    e.exigirBooleano('activa', datos?.activa, { requerido: false });
    e.lanzarSiHay();

    const correos = [...new Set(datos.correos.map((c) => c.trim().toLowerCase()))];
    if (correos.join(',').length > 500) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'correos', mensaje: MENSAJES.VALIDACION.LONGITUD_MAXIMA('correos', 500) }]);
    }
    const activa = datos.activa ?? true;

    await db.conTransaccion(async (conexion) => {
      const config = await this.#leerConfiguracion();
      const anterior = config.aInstantanea();
      config.actualizar({ correos, frecuencia: datos.frecuencia, activa });
      const f = config.aFilaBaseDatos();
      await conexion.execute(
        `INSERT INTO config_alertas_stock (id_config, correos, frecuencia, activa, fecha_actualizacion) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE correos = VALUES(correos), frecuencia = VALUES(frecuencia), activa = VALUES(activa),
                                 fecha_actualizacion = VALUES(fecha_actualizacion)`,
        [f.id_config, f.correos, f.frecuencia, f.activa, f.fecha_actualizacion]
      );
      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_PRODUCTOS,
        accion: BITACORA.ACTUALIZAR,
        entidad: BITACORA.ENTIDAD_CONFIG_ALERTAS,
        idEntidad: 1,
        valorAnterior: { correos: anterior.correos, frecuencia: anterior.frecuencia, activa: anterior.activa },
        valorNuevo: { correos, frecuencia: datos.frecuencia, activa }
      });
    });
    return this.obtenerConfiguracion();
  }
}

module.exports = new ConfigAlertasStockService();
