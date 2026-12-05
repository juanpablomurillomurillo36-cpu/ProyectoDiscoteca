/**
 * services/ingreso.service.js
 * ---------------------------------------------------------------------
 * Control de entradas (spec 009):
 *  HU-55 registro rapido en la puerta    (FR-001, FR-002)
 *  HU-56 codigos QR                      (FR-003, FR-004, RN-16)
 *  HU-57 consultar por QR                (FR-005)
 *  HU-58 registrar ingreso               (FR-006..FR-009, RN-15, RNF-SAF-01/02)
 *  HU-59 consultar ingresos              (FR-010)
 *  HU-60 reporte de afluencia            (FR-011)
 *  HU-61 aforo y salidas                 (FR-012, FR-013)
 *
 * Cada entrada bloquea la fila de config_aforo (FOR UPDATE): las entradas
 * simultaneas se validan en orden y la ocupacion nunca supera el aforo (SC-002).
 * Un ingreso denegado responde 409 con el motivo y el intento se guarda FUERA
 * de la transaccion (que se revierte).
 */

const db = require('../config/database');
const { Ingreso } = require('../models/Ingreso');
const { Cliente } = require('../models/Cliente');
const { CodigoQR } = require('../models/CodigoQR');
const { PersonaIngreso } = require('../models/PersonaIngreso');
const clienteService = require('./cliente.service');
const clienteVipService = require('./clienteVip.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { HTTP, CODIGO_ERROR, REGLAS_INGRESO: R, REGLAS_CLIENTE } = require('../utils/constants');
const { Acceso } = require('../models/Acceso');
const configAforoService = require('./configAforo.service');
const intentoFallidoService = require('./intentoFallido.service');

// 2026-12-05: el ingreso es de un cliente o de una persona del registro rapido (personas_ingreso).
const COLUMNAS_INGRESO = `i.*, COALESCE(c.primer_nombre, pe.primer_nombre) AS c_primer_nombre,
  COALESCE(c.primer_apellido, pe.primer_apellido) AS c_primer_apellido, COALESCE(c.documento, pe.documento) AS c_documento`;
const DESDE_INGRESO = 'ingresos i LEFT JOIN clientes c ON c.id_cliente = i.id_cliente LEFT JOIN personas_ingreso pe ON pe.id_persona = i.id_persona';
const NOMBRE_O_DOCUMENTO = "(CONCAT_WS(' ', COALESCE(c.primer_nombre, pe.primer_nombre), COALESCE(c.primer_apellido, pe.primer_apellido)) LIKE ? OR COALESCE(c.documento, pe.documento) LIKE ?)";
function denegar(motivo) {
  return new AppError(MENSAJES.INGRESO.DENEGADO(MENSAJES.INGRESO.MOTIVOS[motivo]), HTTP.CONFLICTO, CODIGO_ERROR.REGLA_NEGOCIO, [
    { campo: 'motivo', mensaje: motivo }
  ]);
}
function motivoDe(error) {
  if (!(error instanceof AppError)) return null;
  const detalle = error.detalles.find((d) => d.campo === 'motivo');
  return detalle && Object.values(R.MOTIVO).includes(detalle.mensaje) ? detalle.mensaje : null;
}

class IngresoService {
  #suscriptoresEntrada = [];

  // ---------------------------------------------------------------- privados
  #validarIdentificacion(datos) {
    const e = new ColectorErrores();
    if (datos?.token === undefined && datos?.idCliente === undefined && datos?.idPersona === undefined) e.agregar('token', MENSAJES.INGRESO.IDENTIFICAR);
    e.exigirTexto('token', datos?.token, { requerido: false, maximo: 64 });
    e.exigirId('idCliente', datos?.idCliente, { requerido: false });
    e.exigirId('idPersona', datos?.idPersona, { requerido: false });
    e.exigirTexto('puerta', datos?.puerta, { requerido: false, maximo: 30 });
    e.lanzarSiHay();
    return {
      token: typeof datos.token === 'string' ? datos.token.trim().toLowerCase() : null,
      idCliente: datos.idCliente !== undefined ? Number(datos.idCliente) : null,
      idPersona: datos.idPersona !== undefined && datos.idCliente === undefined && datos.token === undefined ? Number(datos.idPersona) : null,
      puerta: formato.limpiarTexto(datos.puerta) ?? R.PUERTA_POR_DEFECTO,
      metodo: datos.token !== undefined ? R.METODO.QR : R.METODO.MANUAL
    };
  }

  async #ocupacionDe(noche, conexion = null) {
    const sql = "SELECT COALESCE(SUM(tipo = 'entrada'), 0) - COALESCE(SUM(tipo = 'salida'), 0) AS ocupacion FROM ingresos WHERE noche_operacion = ?";
    const fila = conexion ? (await conexion.execute(sql, [noche]))[0][0] : await db.obtenerUno(sql, [noche]);
    return Math.max(0, Number(fila?.ocupacion ?? 0));
  }

  /** sujeto: Cliente o PersonaIngreso (registro rapido, sin cuenta). */
  async #estaAdentro(conexion, sujeto, noche) {
    const columna = sujeto instanceof PersonaIngreso ? 'id_persona' : 'id_cliente';
    const [[fila]] = await conexion.execute(
      `SELECT COALESCE(SUM(tipo = 'entrada'), 0) - COALESCE(SUM(tipo = 'salida'), 0) AS abiertas FROM ingresos WHERE ${columna} = ? AND noche_operacion = ?`,
      [sujeto.id, noche]
    );
    return Number(fila.abiertas) > 0;
  }

  #resumenOcupacion(ocupacion, config) {
    const porcentaje = config.aforoMaximo > 0 ? Math.round((ocupacion / config.aforoMaximo) * 1000) / 10 : 0;
    const alerta = porcentaje >= config.umbralAlerta;
    return {
      ocupacion,
      aforoMaximo: config.aforoMaximo,
      umbralAlerta: config.umbralAlerta,
      porcentaje,
      disponible: Math.max(0, config.aforoMaximo - ocupacion),
      alerta,
      mensajeAlerta: alerta ? MENSAJES.INGRESO.ALERTA_AFORO(porcentaje) : null
    };
  }

  /** Identifica al cliente por QR (activo) o por id (registro manual), o a la persona del registro rapido. */
  async #identificar(conexion, ident, { exigirQrActivo = true } = {}) {
    if (ident.idPersona !== null) {
      const [personas] = await conexion.execute('SELECT * FROM personas_ingreso WHERE id_persona = ? FOR UPDATE', [ident.idPersona]);
      if (personas.length === 0) {
        throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idPersona', mensaje: `No existe la persona ${ident.idPersona}.` }]);
      }
      const persona = PersonaIngreso.desdeFila(personas[0]);
      // Si ya creo su cuenta, el ingreso es del cliente.
      if (persona.idCliente === null) return persona;
      return this.#identificar(conexion, { ...ident, idPersona: null, idCliente: persona.idCliente }, { exigirQrActivo });
    }
    let idCliente = ident.idCliente;
    if (ident.token !== null) {
      const [filas] = await conexion.execute('SELECT * FROM codigos_qr WHERE token = ?', [ident.token]);
      const qr = CodigoQR.desdeFila(filas[0]);
      if (qr === null) throw denegar(R.MOTIVO.QR_INVALIDO);
      if (exigirQrActivo && !qr.estaActivo()) throw denegar(R.MOTIVO.QR_INACTIVO);
      idCliente = qr.idCliente;
    }
    const [filas] = await conexion.execute('SELECT * FROM clientes WHERE id_cliente = ? FOR UPDATE', [idCliente]);
    if (filas.length === 0) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idCliente', mensaje: MENSAJES.CLIENTE.NO_EXISTE(idCliente) }]);
    }
    return Cliente.desdeFila(filas[0]);
  }

  async #insertarIngreso(conexion, ingreso) {
    const f = ingreso.aFilaBaseDatos();
    const columnas = Object.keys(f);
    const [r] = await conexion.execute(
      `INSERT INTO ingresos (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`,
      columnas.map((c) => f[c])
    );
    ingreso.id = r.insertId;
    return ingreso;
  }

  #contexto(contexto = {}, datos = {}) {
    const dispositivo = typeof datos.tipoDispositivo === 'string' ? formato.limpiarTexto(datos.tipoDispositivo).slice(0, 30) : null;
    return { tipoDispositivo: dispositivo ?? Acceso.tipoDispositivoDe(contexto.userAgent) };
  }

  // ---------------------------------------------------------------- HU-58 / HU-61
  /** HU-58 · FR-006..FR-009, RN-15 */
  async registrarEntrada(datos, usuario, contextoHttp = {}) {
    const ident = this.#validarIdentificacion(datos);
    const contexto = this.#contexto(contextoHttp, datos);
    const noche = Ingreso.nocheDe();

    // Caso limite: doble lectura del mismo QR en 10 s -> se muestra el resultado anterior.
    if (ident.token !== null) {
      const previo = await db.obtenerUno(
        `SELECT ${COLUMNAS_INGRESO} FROM ${DESDE_INGRESO} INNER JOIN codigos_qr q ON q.id_cliente = i.id_cliente AND q.token = ?
         WHERE i.tipo = 'entrada' AND TIMESTAMP(i.fecha, i.hora) >= NOW() - INTERVAL ${R.SEGUNDOS_DOBLE_LECTURA} SECOND
           AND NOT EXISTS (SELECT 1 FROM ingresos s WHERE s.id_cliente = i.id_cliente AND s.id_ingreso > i.id_ingreso)
         ORDER BY i.id_ingreso DESC LIMIT 1`,
        [ident.token]
      );
      if (previo !== null) {
        return {
          resultado: 'permitido',
          mensaje: MENSAJES.INGRESO.DOBLE_LECTURA,
          duplicado: true,
          ingreso: Ingreso.desdeFila(previo),
          ocupacion: this.#resumenOcupacion(await this.#ocupacionDe(noche), await configAforoService.leer())
        };
      }
    }

    let idClienteIdentificado = null;
    try {
      return await db.conTransaccion(async (conexion) => {
        const config = await configAforoService.leer(conexion, true); // serializa las entradas (SC-002)
        const cliente = await this.#identificar(conexion, ident);
        const esPersona = cliente instanceof PersonaIngreso;
        idClienteIdentificado = esPersona ? null : cliente.id;
        if (!cliente.estaActivo()) throw denegar(R.MOTIVO.CLIENTE_INACTIVO);
        if (!cliente.esMayorDeEdad()) throw denegar(R.MOTIVO.MENOR_EDAD);
        if (await this.#estaAdentro(conexion, cliente, noche)) throw denegar(R.MOTIVO.YA_ADENTRO);
        const ocupacion = await this.#ocupacionDe(noche, conexion);
        if (ocupacion >= config.aforoMaximo) throw denegar(R.MOTIVO.AFORO_COMPLETO);

        const beneficios = esPersona ? { esVip: false, nivel: null, accesoPrioritario: false } : await clienteVipService.beneficiosDe(cliente.id, conexion);
        const ingreso = await this.#insertarIngreso(
          conexion,
          new Ingreso({
            idCliente: esPersona ? null : cliente.id,
            idPersona: esPersona ? cliente.id : null,
            tipo: R.TIPO.ENTRADA,
            noche,
            puerta: ident.puerta,
            metodo: ident.metodo,
            prioritario: beneficios.accesoPrioritario,
            idUsuario: usuario.id,
            tipoDispositivo: contexto.tipoDispositivo
          })
        );
        // Puntos y demas reacciones (019) son solo de clientes.
        if (!esPersona) await this.alRegistrarEntrada(conexion, { cliente, ingreso, beneficios, usuario });
        return {
          resultado: 'permitido',
          mensaje: MENSAJES.INGRESO.PERMITIDO,
          duplicado: false,
          ingreso,
          cliente: cliente.aResumen(),
          vip: { esVip: beneficios.esVip, nivel: beneficios.nivel, prioritario: beneficios.accesoPrioritario },
          ocupacion: this.#resumenOcupacion(ocupacion + 1, config)
        };
      });
    } catch (error) {
      const motivo = motivoDe(error);
      if (motivo !== null) await intentoFallidoService.registrar(ident, motivo, idClienteIdentificado, usuario, contexto);
      throw error;
    }
  }

  /**
   * Otras specs reaccionan a una entrada dentro de la MISMA transaccion
   * (p. ej. la 019 acumula los puntos por ingreso). Si un suscriptor falla,
   * la entrada se revierte.
   * @param {(conexion, { cliente, ingreso, beneficios, usuario }) => Promise<void>} funcion
   */
  suscribirEntrada(funcion) {
    this.#suscriptoresEntrada.push(funcion);
  }

  async alRegistrarEntrada(conexion, evento) {
    for (const funcion of this.#suscriptoresEntrada) await funcion(conexion, evento);
  }

  /** HU-61 esc. 2 · FR-013: la ocupacion baja en uno. */
  async registrarSalida(datos, usuario, contextoHttp = {}) {
    const ident = this.#validarIdentificacion(datos);
    const contexto = this.#contexto(contextoHttp, datos);
    const noche = Ingreso.nocheDe();
    return db.conTransaccion(async (conexion) => {
      const config = await configAforoService.leer(conexion, true);
      const cliente = await this.#identificar(conexion, ident, { exigirQrActivo: false });
      const esPersona = cliente instanceof PersonaIngreso;
      if (!(await this.#estaAdentro(conexion, cliente, noche))) throw AppError.reglaNegocio(MENSAJES.INGRESO.SIN_ENTRADA);
      const ingreso = await this.#insertarIngreso(
        conexion,
        new Ingreso({ idCliente: esPersona ? null : cliente.id, idPersona: esPersona ? cliente.id : null, tipo: R.TIPO.SALIDA, noche, puerta: ident.puerta, metodo: ident.metodo, idUsuario: usuario.id, tipoDispositivo: contexto.tipoDispositivo })
      );
      return { ingreso, cliente: cliente.aResumen(), ocupacion: this.#resumenOcupacion(await this.#ocupacionDe(noche, conexion), config) };
    });
  }

  /** HU-61 esc. 1: ocupacion de la noche con alerta de umbral. */
  async ocupacion() {
    const noche = Ingreso.nocheDe();
    return { noche, ...this.#resumenOcupacion(await this.#ocupacionDe(noche), await configAforoService.leer()) };
  }

  // ---------------------------------------------------------------- HU-55 / HU-56 / HU-57
  /**
   * HU-55 · FR-001, FR-002 (2026-12-05): registro rapido en la puerta SIN crear cliente ni cuenta.
   *  - Si el documento es de un cliente, se devuelve ese cliente (se registra su ingreso como siempre).
   *  - Si no, se guarda (o se reutiliza) la persona con sus datos basicos y se registra su ENTRADA
   *    de una vez (mayor de edad, aforo, que no este adentro). Sus ingresos pasan a su cuenta cuando la crea.
   */
  async registroRapido(datosCrudos, usuario, contextoHttp = {}) {
    const datos = formato.soloCamposPermitidos(datosCrudos, PersonaIngreso.CAMPOS);
    for (const [campo, valor] of Object.entries(datos)) if (typeof valor === 'string') datos[campo] = formato.limpiarTexto(valor);
    if (typeof datos.tipoDocumento === 'string') datos.tipoDocumento = datos.tipoDocumento.toUpperCase();
    const e = new ColectorErrores();
    e.exigirValorDeLista('tipoDocumento', datos.tipoDocumento, REGLAS_CLIENTE.TIPOS_DOCUMENTO, { requerido: false });
    e.exigirTexto('numeroDocumento', datos.numeroDocumento, { minimo: 5, maximo: 15, patron: REGLAS_CLIENTE.PATRON_DOCUMENTO, ejemplo: '1037111222' });
    e.lanzarSiHay();

    const cliente = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE documento = ?', [datos.numeroDocumento]);
    if (cliente !== null) return { existente: true, cliente: await clienteService.obtenerDetalle(cliente.id_cliente) };

    let persona = PersonaIngreso.desdeFila(await db.obtenerUno('SELECT * FROM personas_ingreso WHERE documento = ?', [datos.numeroDocumento]));
    if (persona === null) {
      e.exigirTexto('primerNombre', datos.primerNombre, { minimo: 2, maximo: 45 });
      e.exigirTexto('primerApellido', datos.primerApellido, { minimo: 2, maximo: 45 });
      e.exigirFecha('fechaNacimiento', datos.fechaNacimiento);
      // RN-02: no se guardan datos de menores (la entrada se negaria igual).
      if (!e.tieneError('fechaNacimiento') && !Cliente.esMayorDeEdad(datos.fechaNacimiento)) e.agregar('fechaNacimiento', MENSAJES.CLIENTE.MENOR_DE_EDAD);
      e.exigirTexto('telefono', datos.telefono, { requerido: false, patron: REGLAS_CLIENTE.PATRON_TELEFONO, ejemplo: '10 digitos' });
      if (datosCrudos?.aceptaDatos !== true) e.agregar('aceptaDatos', MENSAJES.CLIENTE.SIN_AUTORIZACION);
      e.lanzarSiHay('No se pudo hacer el registro rapido porque hay datos invalidos.');
      persona = new PersonaIngreso({ ...datos, aceptaDatos: true, fechaCreacion: new Date() });
      const f = persona.aFilaBaseDatos();
      const columnas = Object.keys(f);
      persona.id = await db.conTransaccion(async (conexion) => {
        const [r] = await conexion.query(`INSERT INTO personas_ingreso (${columnas.join(', ')}) VALUES (?)`, [columnas.map((c) => f[c])]);
        return r.insertId;
      });
    }

    const entrada = await this.registrarEntrada({ idPersona: persona.id, puerta: datosCrudos?.puerta, tipoDispositivo: datosCrudos?.tipoDispositivo }, usuario, contextoHttp);
    return { existente: false, persona: persona.toJSON(), ...entrada };
  }

  // ---------------------------------------------------------------- HU-59 / HU-60
  /** HU-59 · FR-010: ?desde&hasta (noche), ?q (nombre o documento), ?tipo (entrada por defecto) */
  async listar(filtros = {}) {
    const tipo = filtros.tipo ?? R.TIPO.ENTRADA;
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('tipo', tipo, Object.values(R.TIPO));
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL().agregar('i.tipo = ?', tipo);
    filtro.siHay(filtros.desde, 'i.noche_operacion >= ?');
    filtro.siHay(filtros.hasta, 'i.noche_operacion <= ?');
    filtro.siHay(filtros.cliente, 'i.id_cliente = ?', Number(filtros.cliente));
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar(NOMBRE_O_DOCUMENTO, patronLike(texto), patronLike(texto));
    const pagina = await listarPaginado({ select: COLUMNAS_INGRESO, desde: DESDE_INGRESO, filtro, orden: 'i.fecha DESC, i.hora DESC, i.id_ingreso DESC', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Ingreso.desdeFila(f)) };
  }

  /** HU-60 · FR-011 */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL().agregar("i.tipo = 'entrada'");
    filtro.siHay(filtros.desde, 'i.noche_operacion >= ?');
    filtro.siHay(filtros.hasta, 'i.noche_operacion <= ?');
    const [totales] = await db.ejecutar(`SELECT COUNT(*) AS ingresos, COUNT(DISTINCT COALESCE(CONCAT('c', i.id_cliente), CONCAT('p', i.id_persona))) AS unicos, COALESCE(SUM(i.prioritario), 0) AS prioritarios FROM ingresos i ${filtro.where}`, filtro.parametros);
    const porNoche = await db.ejecutar(`SELECT i.noche_operacion AS noche, COUNT(*) AS ingresos FROM ingresos i ${filtro.where} GROUP BY i.noche_operacion ORDER BY noche`, filtro.parametros);
    const porHora = await db.ejecutar(`SELECT HOUR(i.hora) AS hora, COUNT(*) AS ingresos FROM ingresos i ${filtro.where} GROUP BY HOUR(i.hora) ORDER BY hora`, filtro.parametros);
    const filtroIntentos = new FiltroSQL();
    filtroIntentos.siHay(filtros.desde, 'noche_operacion >= ?');
    filtroIntentos.siHay(filtros.hasta, 'noche_operacion <= ?');
    const intentos = await db.ejecutar(`SELECT motivo, COUNT(*) AS total FROM intentos_fallidos ${filtroIntentos.where} GROUP BY motivo ORDER BY total DESC`, filtroIntentos.parametros);
    const lista = await db.ejecutar(`SELECT ${COLUMNAS_INGRESO} FROM ${DESDE_INGRESO} ${filtro.where} ORDER BY i.fecha, i.hora`, filtro.parametros);
    return {
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null },
      totalIngresos: Number(totales.ingresos),
      clientesUnicos: Number(totales.unicos),
      prioritarios: Number(totales.prioritarios),
      porNoche: porNoche.map((f) => ({ noche: fechas.aFechaISO(f.noche), ingresos: Number(f.ingresos) })),
      porHora: porHora.map((f) => ({ hora: Number(f.hora), ingresos: Number(f.ingresos) })),
      intentosFallidosPorMotivo: intentos.map((f) => ({ motivo: f.motivo, descripcion: MENSAJES.INGRESO.MOTIVOS[f.motivo], total: Number(f.total) })),
      ingresos: lista.map((f) => Ingreso.desdeFila(f))
    };
  }
}

module.exports = new IngresoService();
