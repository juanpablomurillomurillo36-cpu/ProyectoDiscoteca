/**
 * services/configCumpleanos.service.js
 * ---------------------------------------------------------------------
 * Felicitacion de cumpleanos (spec 018, HU-128, FR-005, FR-006). Tabla `config_cumpleanos` (una fila).
 * procesar() lo llama el programador de index.js cada minuto: corre una vez al dia,
 * despues de la hora configurada; los nacidos el 29 de febrero se felicitan el 28.
 */

const db = require('../config/database');
const { ConfigCumpleanos } = require('../models/ConfigCumpleanos');
const { PlantillaMensaje } = require('../models/PlantillaMensaje');
const bitacora = require('./bitacora.service');
const plantillaService = require('./plantillaMensaje.service');
const suscripcionService = require('./suscripcionCliente.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { REGLAS_NOTIFICACION: R, BITACORA } = require('../utils/constants');
const envioService = require('./envio.service');

const esBisiesto = (ano) => (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;

class ConfigCumpleanosService {
  // ================================================================ Felicitacion de cumpleanos (spec 018, HU-128, FR-005, FR-006)
  async #leer() {
    return ConfigCumpleanos.desdeFila(await db.obtenerUno('SELECT * FROM config_cumpleanos WHERE id_config = 1'));
  }

  async obtener() {
    return (await this.#leer()).toJSON();
  }

  /** HU-128: PUT /configuracion/cumpleanos */
  async actualizar(datosCrudos, autor) {
    const datos = formato.soloCamposPermitidos(datosCrudos, ['activo', 'hora', 'idPlantilla', 'cupon', 'beneficio']);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['activo', 'hora', 'idPlantilla', 'cupon', 'beneficio']));
    const e = new ColectorErrores();
    e.exigirBooleano('activo', datos.activo, { requerido: false });
    e.exigirHora('hora', datos.hora, { requerido: false });
    e.exigirId('idPlantilla', datos.idPlantilla, { requerido: false });
    e.exigirTexto('cupon', datos.cupon, { requerido: false, minimo: 3, maximo: 40, patron: /^[A-Za-z0-9_-]+$/, ejemplo: 'CUMPLE15' });
    e.exigirTexto('beneficio', datos.beneficio, { requerido: false, minimo: 3, maximo: 120 });
    e.lanzarSiHay();
    if (datos.idPlantilla !== undefined && datos.idPlantilla !== null) await plantillaService.utilizable(Number(datos.idPlantilla), 'cumpleanos');
    const config = await this.#leer();
    const actual = config.toJSON();
    config.aplicarCambios(datos);
    await db.conTransaccion(async (conexion) => {
      const f = config.aFilaBaseDatos();
      await conexion.execute(
        `INSERT INTO config_cumpleanos (id_config, activo, hora, id_plantilla, cupon, beneficio, fecha_actualizacion) VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE activo = VALUES(activo), hora = VALUES(hora), id_plantilla = VALUES(id_plantilla), cupon = VALUES(cupon), beneficio = VALUES(beneficio), fecha_actualizacion = VALUES(fecha_actualizacion)`,
        [f.id_config, f.activo, f.hora, f.id_plantilla, f.cupon, f.beneficio, f.fecha_actualizacion]
      );
      await bitacora.registrar(conexion, { idUsuario: autor.id, modulo: BITACORA.MODULO_NOTIFICACIONES, accion: BITACORA.ACTUALIZAR, entidad: BITACORA.ENTIDAD_CONFIG_CUMPLEANOS, idEntidad: null, valorAnterior: actual, valorNuevo: datos });
    });
    return this.obtener();
  }

  /** Dias (MM-DD) que se felicitan en una fecha. */
  #diasDe(fecha) {
    const md = fechas.aFechaISO(fecha).slice(5);
    return md === '02-28' && !esBisiesto(fecha.getFullYear()) ? ['02-28', '02-29'] : [md];
  }

  /**
   * HU-128 esc. 1 y 2. Sin `forzar`, solo corre una vez al dia y despues de la hora configurada.
   * @returns {Promise<object|null>} resumen, o null si no tocaba
   */
  async procesar(ahora = new Date(), { forzar = false } = {}) {
    const config = await this.#leer();
    const conf = config.toJSON();
    const hoy = fechas.aFechaISO(ahora);
    if (!forzar && (!conf.activo || conf.ultimoProceso === hoy || fechas.aHoraCorta(ahora) < conf.hora)) return null;

    let plantilla = null;
    if (conf.idPlantilla !== null) plantilla = PlantillaMensaje.desdeFila(await db.obtenerUno("SELECT * FROM plantillas_mensaje WHERE id_plantilla = ? AND estado = 'activo'", [conf.idPlantilla]));
    const titulo = plantilla?.titulo ?? MENSAJES.CUMPLEANOS.TITULO_DEFECTO;
    const cuerpo = plantilla?.cuerpo ?? MENSAJES.CUMPLEANOS.CUERPO_DEFECTO;

    const dias = this.#diasDe(ahora);
    const cond = suscripcionService.condicionElegible('cumpleanos');
    const filas = await db.ejecutar(
      `SELECT ${suscripcionService.COLUMNAS_DESTINATARIO} FROM clientes c
       WHERE ${cond.sql} AND c.fecha_nacimiento IS NOT NULL AND DATE_FORMAT(c.fecha_nacimiento, '%m-%d') IN (${dias.map(() => '?').join(', ')})
         AND NOT EXISTS (SELECT 1 FROM envios x WHERE x.tipo = 'cumpleanos' AND x.id_cliente = c.id_cliente AND YEAR(x.fecha) = ?)
       ORDER BY c.id_cliente`,
      [...cond.parametros, ...dias, ahora.getFullYear()]
    );
    const [sinFecha] = await db.ejecutar("SELECT COUNT(*) AS n FROM clientes c WHERE c.estado = 'activo' AND c.fecha_nacimiento IS NULL");
    const resumen = { fecha: hoy, cumpleaneros: filas.length, enviadosTelegram: 0, enviadosCorreo: 0, fallidos: 0, omitidos: 0, sinFechaNacimiento: Number(sinFecha.n) };
    for (const fila of filas) {
      const valores = { nombre: fila.primer_nombre, fecha: hoy, hora: conf.hora, cupon: conf.cupon ?? '', beneficio: conf.beneficio ?? '', evento: '' };
      const resultado = await notificador.entregar({
        chatId: fila.chat_id,
        email: fila.email,
        titulo: PlantillaMensaje.rellenar(titulo, valores),
        cuerpo: PlantillaMensaje.rellenar(cuerpo, valores),
        botones: [[{ text: MENSAJES.TELEGRAM.BOTON_BAJA_CUMPLEANOS, callback_data: `${R.CALLBACK_BAJA}cumpleanos` }]],
        pieCorreo: MENSAJES.SUSCRIPCION.PIE_CORREO(suscripcionService.enlaceBaja(fila.id_cliente, 'cumpleanos'))
      });
      await envioService.registrar({ tipo: R.TIPO_ENVIO.CUMPLEANOS, idCliente: fila.id_cliente, asunto: PlantillaMensaje.rellenar(titulo, valores), resultado });
      if (resultado.estado === R.ESTADO_ENVIO.ENVIADO) resumen[resultado.canal === R.CANAL.TELEGRAM ? 'enviadosTelegram' : 'enviadosCorreo'] += 1;
      else if (resultado.estado === R.ESTADO_ENVIO.FALLIDO) resumen.fallidos += 1;
      else resumen.omitidos += 1;
    }
    config.registrarProceso(hoy);
    const f = config.aFilaBaseDatos();
    await db.ejecutar('UPDATE config_cumpleanos SET ultimo_proceso = ? WHERE id_config = ?', [f.ultimo_proceso, f.id_config]);
    return resumen;
  }
}

module.exports = new ConfigCumpleanosService();
