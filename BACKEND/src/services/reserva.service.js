/**
 * services/reserva.service.js
 * ---------------------------------------------------------------------
 * Reservas (spec 013, HU-82..HU-88).
 * La disponibilidad se valida con la fila del espacio bloqueada (FOR UPDATE):
 * dos reservas simultaneas del mismo espacio -> la segunda recibe 409 (SC-001).
 * HistorialReserva = bitacora (entidad 'reserva').
 */

const db = require('../config/database');
const { Espacio } = require('../models/Espacio');
const { Reserva } = require('../models/Reserva');
const { DetalleReserva } = require('../models/DetalleReserva');
const bitacora = require('./bitacora.service');
const clienteService = require('./cliente.service');
const servicioService = require('./servicio.service');
const clienteVipService = require('./clienteVip.service');
const ingresoService = require('./ingreso.service');
const notificador = require('../utils/notificador');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { HTTP, CODIGO_ERROR, REGLAS_RESERVA: R, PERIODOS_SQL, BITACORA } = require('../utils/constants');
const espacioService = require('./espacio.service');
const detalleReservaService = require('./detalleReserva.service');

const COLUMNAS = `r.*, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre_cliente, c.email AS correo_cliente, e.nombre AS nombre_espacio`;
const DESDE = 'reservas r INNER JOIN clientes c ON c.id_cliente = r.id_cliente LEFT JOIN espacios e ON e.id_espacio = r.id_espacio';
function horario(fecha, horaInicio, horaFin) {
  const inicio = `${fecha}T${horaInicio.slice(0, 5)}`;
  if (!horaFin) return { inicio, fin: Reserva.finPorDefecto(inicio) };
  const fechaFin = horaFin.slice(0, 5) <= horaInicio.slice(0, 5) ? fechas.sumarDias(fecha, 1) : fecha;
  return { inicio, fin: `${fechaFin}T${horaFin.slice(0, 5)}` };
}

class ReservaService {
  #ordenes = {
    fecha: 'r.fecha ASC, r.hora ASC',
    '-fecha': 'r.fecha DESC, r.hora DESC',
    cliente: 'c.primer_nombre ASC, c.primer_apellido ASC',
    '-cliente': 'c.primer_nombre DESC'
  };

  constructor() {
    // RN-23 / FR-008: al registrar la entrada del cliente, su reserva confirmada de esa noche pasa a cumplida.
    ingresoService.suscribirEntrada((conexion, evento) => this.marcarCumplidas(conexion, evento));
  }

  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, { idUsuario: autor?.id ?? null, modulo: BITACORA.MODULO_RESERVAS, accion, entidad, idEntidad: id, valorAnterior: anterior, valorNuevo: nuevo });
  }

  /** RN-21 dentro de la transaccion; 409 con sugerencias de espacios libres. */
  async #verificarEspacio(conexion, reserva, idExcluido = 0) {
    const [filas] = await conexion.execute('SELECT * FROM espacios WHERE id_espacio = ? FOR UPDATE', [reserva.idEspacio]);
    if (filas.length === 0) throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idEspacio', mensaje: MENSAJES.ESPACIO.NO_EXISTE(reserva.idEspacio) }]);
    const espacio = Espacio.desdeFila(filas[0]);
    if (!espacio.estaActivo()) throw AppError.reglaNegocio(MENSAJES.ESPACIO.INACTIVO(espacio.nombre));
    const sinCapacidad = !espacio.admite(reserva.numeroPersonas);
    // 2026-12-05: un espacio se reserva una sola vez por noche (fecha de la reserva).
    const noche = fechas.aFechaHoraMySQL(reserva.inicio).slice(0, 10);
    const ocupado = !sinCapacidad && (await espacioService.tieneReservaQueCruza(conexion, espacio.id, reserva.inicio, reserva.fin, idExcluido, noche));
    if (sinCapacidad || ocupado) {
      const libres = await espacioService.disponibles({ inicio: reserva.inicio, fin: reserva.fin, personas: reserva.numeroPersonas, tipo: espacio.tipo, excluirReserva: idExcluido, noche });
      const sugerencias = libres.filter((l) => l.id !== espacio.id).map((l) => ({ campo: 'sugerencias', mensaje: MENSAJES.RESERVA.SUGERENCIA(l.nombre, l.id) }));
      throw new AppError(
        sinCapacidad ? MENSAJES.RESERVA.CAPACIDAD(espacio.capacidad) : MENSAJES.RESERVA.OCUPADO,
        HTTP.CONFLICTO,
        CODIGO_ERROR.REGLA_NEGOCIO,
        sugerencias.length > 0 ? sugerencias : [{ campo: 'sugerencias', mensaje: MENSAJES.RESERVA.SIN_SUGERENCIAS }]
      );
    }
    return espacio;
  }

  /** FR-004: precio vigente del servicio y descuento VIP del cliente. */
  async #detallesDe(conexion, servicios, idCliente) {
    if (!Array.isArray(servicios) || servicios.length === 0) return [];
    const beneficios = await clienteVipService.beneficiosDe(idCliente, conexion);
    const detalles = [];
    for (const item of servicios) {
      const servicio = await servicioService.verificarActivo(conexion, Number(item.idServicio), 'servicios');
      detalles.push(new DetalleReserva({ idServicio: servicio.id, nombreServicio: servicio.nombre, cantidad: item.cantidad ?? 1, precioUnitario: servicio.precio, descuento: beneficios.descuentoReservas }));
    }
    return detalles;
  }

  #validarReserva(e, datos, creando) {
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('idEspacio')) e.exigirId('idEspacio', datos.idEspacio);
    if (hay('fecha')) e.exigirFecha('fecha', datos.fecha);
    if (hay('horaInicio')) e.exigirHora('horaInicio', datos.horaInicio);
    if (hay('horaFin')) e.exigirHora('horaFin', datos.horaFin, { requerido: false });
    if (hay('numeroPersonas')) e.exigirEntero('numeroPersonas', datos.numeroPersonas, { minimo: 1, maximo: 100 });
    if (hay('tipo')) e.exigirValorDeLista('tipo', datos.tipo, R.TIPOS_ESPACIO, { requerido: false });
    if (hay('observaciones')) e.exigirTexto('observaciones', datos.observaciones, { requerido: false, maximo: 300 });
    if (Object.hasOwn(datos, 'servicios')) {
      if (!Array.isArray(datos.servicios)) e.agregar('servicios', MENSAJES.VALIDACION.LISTA('servicios'));
      else datos.servicios.forEach((s, i) => {
        e.exigirId(`servicios[${i}].idServicio`, s?.idServicio);
        e.exigirEntero(`servicios[${i}].cantidad`, s?.cantidad, { requerido: false, minimo: 1, maximo: 100 });
      });
    }
  }

  /** Guarda el estado y la fecha de actualizacion leidos del objeto Reserva. */
  async #guardarEstado(conexion, reserva) {
    const f = reserva.aFilaBaseDatos();
    await conexion.execute('UPDATE reservas SET estado = ?, fecha_actualizacion = ? WHERE id_reserva = ?', [f.estado, f.fecha_actualizacion, reserva.id]);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE r.id_reserva = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.RESERVA.NO_EXISTE(id));
    return detalleReservaService.cargarEn(Reserva.desdeFila(filas[0]), conexion);
  }

  async #notificar(reserva, estado) {
    if (!reserva.correoCliente) return;
    const j = reserva.toJSON();
    await notificador.enviar({
      para: [reserva.correoCliente],
      asunto: MENSAJES.RESERVA.CORREO_ASUNTO(reserva.codigo, estado),
      texto: MENSAJES.RESERVA.CORREO_TEXTO(reserva.nombreCliente, reserva.codigo, estado, j.fecha, j.inicio.slice(11), reserva.nombreEspacio)
    });
  }

  // ================================================================ reservas
  /** HU-82 · FR-002..FR-004 (y HU-88 con origen 'cliente'). */
  async crear(datos, autor, { origen = R.ORIGEN.INTERNO, idClienteForzado = null } = {}) {
    const observaciones = typeof datos?.observaciones === 'string' ? formato.limpiarTexto(datos.observaciones) : datos?.observaciones;
    const e = new ColectorErrores();
    this.#validarReserva(e, { ...datos, observaciones }, true);
    if (idClienteForzado === null) {
      if (datos?.idCliente === undefined && (datos?.cliente === undefined || typeof datos.cliente !== 'object')) e.agregar('idCliente', MENSAJES.RESERVA.CLIENTE_REQUERIDO);
      else if (datos.idCliente !== undefined) e.exigirId('idCliente', datos.idCliente);
    }
    e.lanzarSiHay('No se pudo registrar la reserva porque hay datos invalidos.');

    const h = horario(datos.fecha, datos.horaInicio, datos.horaFin);
    const reservaTmp = new Reserva({ idCliente: 0, idEspacio: datos.idEspacio, inicio: h.inicio, fin: h.fin, numeroPersonas: datos.numeroPersonas });
    if (!reservaTmp.esFutura()) throw AppError.validacion(MENSAJES.RESERVA.PASADA, [{ campo: 'horaInicio', mensaje: MENSAJES.RESERVA.PASADA }]);

    // HU-82 esc. 2: cliente nuevo en el mismo flujo.
    const idCliente = idClienteForzado ?? (datos.idCliente !== undefined ? Number(datos.idCliente) : (await clienteService.crear(datos.cliente, autor)).id);

    const reserva = new Reserva({
      idCliente,
      idEspacio: datos.idEspacio,
      inicio: h.inicio,
      fin: h.fin,
      numeroPersonas: datos.numeroPersonas,
      origen,
      observaciones: observaciones ?? null,
      idUsuario: autor.id,
      fechaCreacion: new Date()
    });
    await db.conTransaccion(async (conexion) => {
      await clienteService.verificarActivo(conexion, idCliente); // RN-13
      const espacio = await this.#verificarEspacio(conexion, reserva);
      if (datos.tipo && datos.tipo !== espacio.tipo) {
        throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'tipo', mensaje: MENSAJES.VALIDACION.VALOR_PERMITIDO('tipo', [espacio.tipo]) }]);
      }
      reserva.asignarEspacio(espacio);
      reserva.asignarDetalles(await this.#detallesDe(conexion, datos.servicios, idCliente));
      const f = reserva.aFilaBaseDatos();
      const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
      const [r] = await conexion.execute(`INSERT INTO reservas (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`, columnas.map((c) => f[c]));
      reserva.id = r.insertId;
      await detalleReservaService.guardar(conexion, reserva.id, reserva.detalles);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_RESERVA, reserva.id, null, reserva.aInstantanea());
    });
    return this.obtenerPorId(reserva.id);
  }

  /** HU-83 · FR-005: ?fecha&desde&hasta&tipo&estado&q (cliente, id o codigo)&cliente&sort */
  async listar(filtros = {}, { soloCliente = null } = {}) {
    const sort = filtros.sort ?? 'fecha';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ESPACIO, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, R.ESTADOS, { requerido: false });
    e.exigirFecha('fecha', filtros.fecha, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    if (soloCliente !== null) filtro.agregar('r.id_cliente = ?', soloCliente);
    else filtro.siHay(filtros.cliente, 'r.id_cliente = ?', Number(filtros.cliente));
    filtro.siHay(filtros.fecha, 'r.fecha = ?');
    filtro.siHay(filtros.desde, 'r.fecha >= ?');
    filtro.siHay(filtros.hasta, 'r.fecha <= ?');
    filtro.siHay(filtros.tipo, 'r.tipo_espacio = ?', R.TIPO_FISICO[filtros.tipo]);
    filtro.siHay(filtros.estado, 'r.estado = ?');
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) {
      filtro.agregar("(CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ? OR r.codigo_qr = ? OR r.id_cliente = ? OR r.id_reserva = ?)", patronLike(texto), texto.toUpperCase(), formato.aEnteroONulo(texto) ?? 0, formato.aEnteroONulo(texto) ?? 0);
    }
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Reserva.desdeFila(f)), hayFiltros: [texto, filtros.fecha, filtros.tipo, filtros.estado, filtros.desde, filtros.hasta, filtros.cliente].some(Boolean) };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE r.id_reserva = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.RESERVA.NO_EXISTE(id));
    return detalleReservaService.cargarEn(Reserva.desdeFila(fila));
  }

  /** HU-84 · FR-006: pendientes o confirmadas; revalida disponibilidad y capacidad. */
  async actualizar(id, datos, autor) {
    const permitidos = ['fecha', 'horaInicio', 'horaFin', 'numeroPersonas', 'idCliente', 'idEspacio', 'servicios', 'observaciones'];
    const campos = formato.soloCamposPermitidos(datos, permitidos);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(permitidos));
    if (typeof campos.observaciones === 'string') campos.observaciones = formato.limpiarTexto(campos.observaciones);
    const e = new ColectorErrores();
    this.#validarReserva(e, campos, false);
    if (Object.hasOwn(campos, 'idCliente')) e.exigirId('idCliente', campos.idCliente);
    e.lanzarSiHay();

    await db.conTransaccion(async (conexion) => {
      const reserva = await this.#obtenerParaEditar(conexion, id);
      if (!reserva.esEditable()) throw AppError.reglaNegocio(MENSAJES.RESERVA.NO_EDITABLE(reserva.estado));
      const anterior = reserva.aInstantanea();
      const j = reserva.toJSON();
      const fecha = campos.fecha ?? j.fecha;
      const horaInicio = campos.horaInicio ?? j.inicio.slice(11);
      const horaFin = campos.horaFin ?? j.fin.slice(11);
      const h = horario(fecha, horaInicio, horaFin);
      reserva.reprogramar(h.inicio, h.fin);
      if (!reserva.esFutura()) throw AppError.validacion(MENSAJES.RESERVA.PASADA, [{ campo: 'horaInicio', mensaje: MENSAJES.RESERVA.PASADA }]);
      if (Object.hasOwn(campos, 'numeroPersonas')) reserva.numeroPersonas = campos.numeroPersonas;
      if (Object.hasOwn(campos, 'observaciones')) reserva.observaciones = campos.observaciones;
      if (Object.hasOwn(campos, 'idCliente')) {
        await clienteService.verificarActivo(conexion, Number(campos.idCliente));
        reserva.idCliente = campos.idCliente;
      }
      if (Object.hasOwn(campos, 'idEspacio')) reserva.asignarEspacio({ id: Number(campos.idEspacio), nombre: null, tipo: null });
      const espacio = await this.#verificarEspacio(conexion, reserva, id);
      reserva.asignarEspacio(espacio);
      if (Object.hasOwn(campos, 'servicios')) {
        reserva.asignarDetalles(await this.#detallesDe(conexion, campos.servicios, reserva.idCliente));
        await detalleReservaService.guardar(conexion, id, reserva.detalles);
      }
      reserva.marcarActualizado();
      const f = reserva.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE reservas SET id_cliente = ?, id_espacio = ?, tipo_espacio = ?, fecha = ?, hora = ?, hora_fin = ?, numero_personas = ?, descuento = ?,
                observaciones = ?, fecha_actualizacion = ? WHERE id_reserva = ?`,
        [f.id_cliente, f.id_espacio, f.tipo_espacio, f.fecha, f.hora, f.hora_fin, f.numero_personas, f.descuento, f.observaciones, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_RESERVA, id, anterior, reserva.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-85 · FR-007: notifica al cliente por correo. */
  async cambiarEstado(id, datos, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, R.ESTADOS);
    e.lanzarSiHay();
    const reserva = await db.conTransaccion(async (conexion) => {
      const r = await this.#obtenerParaEditar(conexion, id);
      const anterior = r.estado;
      if (!r.puedePasarA(datos.estado)) throw AppError.reglaNegocio(MENSAJES.RESERVA.TRANSICION(anterior, datos.estado, r.estadosSiguientes()));
      r.cambiarEstado(datos.estado);
      r.marcarActualizado();
      await this.#guardarEstado(conexion, r);
      // 016 caso limite: los pre-pedidos de una reserva cancelada se cancelan.
      if (datos.estado === R.ESTADO.CANCELADA) await require('./pedido.service').cancelarPorReserva(conexion, id, autor);
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_RESERVA, id, { estado: anterior }, { estado: datos.estado });
      return r;
    });
    if ([R.ESTADO.CONFIRMADA, R.ESTADO.CANCELADA].includes(datos.estado)) await this.#notificar(reserva, datos.estado);
    return this.obtenerPorId(id);
  }

  /** RN-23 / FR-008: suscrito a las entradas de la 009 (misma transaccion). */
  async marcarCumplidas(conexion, { cliente, ingreso }) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE r.id_cliente = ? AND r.fecha = ? AND r.estado = 'confirmada' FOR UPDATE`, [
      cliente.id,
      ingreso.noche
    ]);
    for (const reserva of filas.map((fila) => Reserva.desdeFila(fila))) {
      const anterior = reserva.estado;
      reserva.cambiarEstado(R.ESTADO.CUMPLIDA);
      reserva.marcarActualizado();
      await this.#guardarEstado(conexion, reserva);
      ingreso.asociarReserva(reserva.id);
      await conexion.execute('UPDATE ingresos SET id_reserva = ? WHERE id_ingreso = ?', [ingreso.aFilaBaseDatos().id_reserva, ingreso.id]);
      await bitacora.registrar(conexion, {
        idUsuario: ingreso.toJSON().idUsuario,
        modulo: BITACORA.MODULO_RESERVAS,
        accion: BITACORA.CAMBIAR_ESTADO,
        entidad: BITACORA.ENTIDAD_RESERVA,
        idEntidad: reserva.id,
        valorAnterior: { estado: anterior },
        valorNuevo: { estado: reserva.estado, idIngreso: ingreso.id }
      });
    }
  }

  /** HU-86 · FR-009, RN-22: eliminacion fisica de pendientes o canceladas, con historial. */
  async eliminar(id, autor) {
    await db.conTransaccion(async (conexion) => {
      const reserva = await this.#obtenerParaEditar(conexion, id);
      if (!reserva.esEliminable()) throw AppError.reglaNegocio(MENSAJES.RESERVA.NO_ELIMINABLE);
      await conexion.execute('DELETE FROM detalle_reserva WHERE id_reserva = ?', [id]);
      await conexion.execute('DELETE FROM reservas WHERE id_reserva = ?', [id]);
      await this.#bitacora(conexion, autor, BITACORA.ELIMINAR, BITACORA.ENTIDAD_RESERVA, id, reserva.aInstantanea(), null);
    });
  }

  /** HU-87 · FR-010 */
  async reporte(filtros = {}) {
    const periodo = filtros.periodo ?? 'mensual';
    const e = new ColectorErrores();
    e.exigirValorDeLista('periodo', periodo, Object.keys(PERIODOS_SQL));
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirValorDeLista('tipo', filtros.tipo, R.TIPOS_ESPACIO, { requerido: false });
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'r.fecha >= ?');
    filtro.siHay(filtros.hasta, 'r.fecha <= ?');
    filtro.siHay(filtros.tipo, 'r.tipo_espacio = ?', R.TIPO_FISICO[filtros.tipo]);
    filtro.siHay(filtros.cliente, 'r.id_cliente = ?', Number(filtros.cliente));
    const porEstado = await db.ejecutar(`SELECT r.estado, COUNT(*) AS total FROM ${DESDE} ${filtro.where} GROUP BY r.estado`, filtro.parametros);
    const porPeriodo = await db.ejecutar(`SELECT ${PERIODOS_SQL[periodo]('r.fecha')} AS periodo, COUNT(*) AS total FROM ${DESDE} ${filtro.where} GROUP BY periodo ORDER BY periodo`, filtro.parametros);
    const ocupacion = await db.ejecutar(
      `SELECT r.id_espacio, e.nombre AS espacio, COUNT(*) AS reservas, SUM(r.numero_personas) AS personas FROM ${DESDE} ${filtro.where} ${filtro.where ? 'AND' : 'WHERE'} r.estado <> 'cancelada'
       GROUP BY r.id_espacio, e.nombre ORDER BY reservas DESC`,
      filtro.parametros
    );
    const [ingresos] = await db.ejecutar(
      `SELECT COALESCE(SUM(d.subtotal - d.subtotal * d.descuento / 100), 0) AS total FROM detalle_reserva d INNER JOIN reservas r ON r.id_reserva = d.id_reserva
       INNER JOIN clientes c ON c.id_cliente = r.id_cliente ${filtro.where} ${filtro.where ? 'AND' : 'WHERE'} r.estado <> 'cancelada'`,
      filtro.parametros
    );
    const detalle = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY r.fecha, r.hora`, filtro.parametros);
    return {
      periodo,
      totalReservas: detalle.length,
      porEstado: Object.fromEntries(R.ESTADOS.map((est) => [est, Number(porEstado.find((p) => p.estado === est)?.total ?? 0)])),
      porPeriodo: porPeriodo.map((p) => ({ periodo: p.periodo, reservas: Number(p.total) })),
      ocupacionPorEspacio: ocupacion.map((o) => ({ idEspacio: o.id_espacio, espacio: o.espacio, reservas: Number(o.reservas), personas: Number(o.personas) })),
      ingresosServiciosAdicionales: Math.round(Number(ingresos.total) * 100) / 100,
      reservas: detalle.map((f) => Reserva.desdeFila(f).toJSON())
    };
  }

  // ================================================================ portal del cliente (HU-88)
  async #clienteDe(usuario) {
    const fila = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    return fila.id_cliente;
  }

  async misReservas(usuario, filtros = {}) {
    return this.listar(filtros, { soloCliente: await this.#clienteDe(usuario) });
  }

  /** FR-011: la reserva del cliente queda pendiente con origen 'cliente'. */
  async reservarComoCliente(usuario, datos) {
    const idCliente = await this.#clienteDe(usuario);
    const { idCliente: _ignorado, cliente: _tambien, ...resto } = datos ?? {};
    return this.crear(resto, usuario, { origen: R.ORIGEN.CLIENTE, idClienteForzado: idCliente });
  }

  /** FR-012: cancelar la propia reserva hasta 2 h antes. */
  async cancelarComoCliente(usuario, idReserva) {
    const idCliente = await this.#clienteDe(usuario);
    const reserva = await this.obtenerPorId(idReserva);
    if (reserva.idCliente !== idCliente) throw AppError.prohibido(MENSAJES.RESERVA.AJENA);
    if (!reserva.puedePasarA(R.ESTADO.CANCELADA)) throw AppError.reglaNegocio(MENSAJES.RESERVA.TRANSICION(reserva.estado, R.ESTADO.CANCELADA, reserva.estadosSiguientes()));
    if (!reserva.clientePuedeCancelar()) throw AppError.reglaNegocio(MENSAJES.RESERVA.CANCELACION_TARDIA);
    return this.cambiarEstado(idReserva, { estado: R.ESTADO.CANCELADA }, usuario);
  }
}

module.exports = new ReservaService();
