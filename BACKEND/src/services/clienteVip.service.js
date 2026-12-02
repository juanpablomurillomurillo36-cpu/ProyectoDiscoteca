/**
 * services/clienteVip.service.js
 * ---------------------------------------------------------------------
 * Condicion VIP de los clientes (spec 008):
 *  HU-49 registrar (FR-001, FR-002, RN-14)   HU-50 consultar (FR-003)
 *  HU-51 actualizar (FR-004)                 HU-52 estado (FR-005)
 *  HU-53 reporte (FR-006)
 * beneficiosDe(idCliente) es la unica fuente de descuentos, multiplicador y
 * prioridad para ingresos (009), reservas (013), ventas (017) y puntos (019).
 */

const db = require('../config/database');
const { ClienteVip } = require('../models/ClienteVip');
const bitacora = require('./bitacora.service');
const clienteService = require('./cliente.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADO, ESTADOS, REGLAS_VIP, BITACORA } = require('../utils/constants');
const nivelVipService = require('./nivelVip.service');

const COLUMNAS = `v.*, n.id_nivel AS n_id_nivel, n.nombre AS n_nombre, n.descuento_reservas AS n_descuento_reservas,
  n.descuento_consumo AS n_descuento_consumo, n.multiplicador_puntos AS n_multiplicador_puntos,
  n.acceso_prioritario AS n_acceso_prioritario, n.beneficios AS n_beneficios, n.estado AS n_estado,
  c.primer_nombre AS c_primer_nombre, c.segundo_nombre AS c_segundo_nombre, c.primer_apellido AS c_primer_apellido,
  c.segundo_apellido AS c_segundo_apellido, c.documento AS c_documento, c.email AS c_email, c.telefono AS c_telefono, c.estado AS c_estado`;
const DESDE = `clientes_vip v INNER JOIN niveles_vip n ON n.id_nivel = v.id_nivel INNER JOIN clientes c ON c.id_cliente = v.id_cliente`;

class ClienteVipService {
  // ================================================================ clientes VIP
  /** Caso limite: condiciones con fecha de fin vencida pasan a inactivas con razon «Vencimiento». */
  async expirarVencidas() {
    const vencidas = await db.ejecutar("SELECT id_cliente_vip FROM clientes_vip WHERE estado = 'activo' AND fecha_fin IS NOT NULL AND fecha_fin < CURDATE()");
    for (const { id_cliente_vip: id } of vencidas) {
      await db.conTransaccion(async (conexion) => {
        const vip = await this.obtenerParaEditar(conexion, id);
        if (vip.estado !== ESTADO.ACTIVO) return; // otro proceso ya la cambio
        vip.cambiarEstado(ESTADO.INACTIVO, REGLAS_VIP.MOTIVO_VENCIMIENTO);
        vip.marcarActualizado();
        await this.#guardarEstado(conexion, vip);
        await this.#marcarClienteVip(conexion, vip.idCliente, false);
        await this.#bitacora(conexion, null, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_CLIENTE_VIP, id, { estado: ESTADO.ACTIVO }, {
          estado: vip.estado,
          motivo: REGLAS_VIP.MOTIVO_VENCIMIENTO
        });
      });
    }
    return vencidas.length;
  }

  #validarCondicion(e, datos, creando) {
    const hay = (c) => creando || Object.hasOwn(datos, c);
    if (hay('idNivel')) e.exigirId('idNivel', datos.idNivel);
    if (hay('fechaInicio')) e.exigirFecha('fechaInicio', datos.fechaInicio);
    if (hay('fechaFin')) e.exigirFecha('fechaFin', datos.fechaFin, { requerido: false });
    if (hay('observaciones')) e.exigirTexto('observaciones', datos.observaciones, { requerido: false, maximo: 300 });
  }

  /** Guarda estado, razon y fecha de actualizacion leidos del objeto ClienteVip. */
  async #guardarEstado(conexion, vip) {
    const f = vip.aFilaBaseDatos();
    await conexion.execute('UPDATE clientes_vip SET estado = ?, motivo_estado = ?, fecha_actualizacion = ? WHERE id_cliente_vip = ?', [
      f.estado,
      f.motivo_estado,
      f.fecha_actualizacion,
      vip.id
    ]);
  }

  /** La marca es_vip del cliente sigue a su condicion VIP (se guarda desde el objeto Cliente). */
  async #marcarClienteVip(conexion, idCliente, esVip) {
    const cliente = await clienteService.obtenerParaEditar(conexion, idCliente);
    cliente.marcarVip(esVip);
    await clienteService.guardarMarcas(conexion, cliente);
  }

  async obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE v.id_cliente_vip = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.CLIENTE_VIP.NO_EXISTE(id));
    return ClienteVip.desdeFila(filas[0]);
  }

  /** HU-49 · FR-001, FR-002, RN-14 */
  async crear(datos, autor) {
    const observaciones = typeof datos?.observaciones === 'string' ? formato.limpiarTexto(datos.observaciones) : datos?.observaciones;
    const e = new ColectorErrores();
    this.#validarCondicion(e, { ...datos, observaciones }, true);
    if (datos?.idCliente === undefined && (datos?.cliente === undefined || typeof datos.cliente !== 'object')) {
      e.agregar('idCliente', MENSAJES.CLIENTE_VIP.CLIENTE_REQUERIDO);
    } else if (datos?.idCliente !== undefined) {
      e.exigirId('idCliente', datos.idCliente);
    }
    if (!e.tieneError('fechaInicio') && !e.tieneError('fechaFin') && datos.fechaFin && datos.fechaFin < datos.fechaInicio) {
      e.agregar('fechaFin', MENSAJES.CLIENTE_VIP.FECHA_FIN);
    }
    e.lanzarSiHay('No se pudo registrar el cliente VIP porque hay datos invalidos.');
    const nivel = await nivelVipService.obtenerActivo(Number(datos.idNivel));

    // FR-002: primero los datos de cliente con sus mismas validaciones.
    const idCliente = datos.idCliente !== undefined ? Number(datos.idCliente) : (await clienteService.crear(datos.cliente, autor)).id;

    const condicion = new ClienteVip({
      idCliente,
      nivel,
      fechaInicio: datos.fechaInicio,
      fechaFin: datos.fechaFin ?? null,
      observaciones,
      fechaCreacion: new Date()
    });
    await db.conTransaccion(async (conexion) => {
      await clienteService.verificarActivo(conexion, idCliente); // RN-14: solo un cliente activo
      const [ya] = await conexion.execute('SELECT id_cliente_vip FROM clientes_vip WHERE id_cliente = ?', [idCliente]);
      if (ya.length > 0) throw AppError.conflicto(MENSAJES.CLIENTE_VIP.YA_ES_VIP);
      const f = condicion.aFilaBaseDatos();
      const [r] = await conexion.execute(
        `INSERT INTO clientes_vip (id_cliente, id_nivel, fecha_inicio, fecha_fin, estado, observaciones, fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [f.id_cliente, f.id_nivel, f.fecha_inicio, f.fecha_fin, f.estado, f.observaciones, f.fecha_creacion]
      );
      condicion.id = r.insertId;
      await this.#marcarClienteVip(conexion, idCliente, true);
      await this.#bitacora(conexion, autor, BITACORA.CREAR, BITACORA.ENTIDAD_CLIENTE_VIP, condicion.id, null, condicion.aInstantanea());
    });
    return this.obtenerPorId(condicion.id);
  }

  /** HU-50 · FR-003: ?q (id, nombre, documento o correo), ?nivel, ?estado */
  async listar(filtros = {}) {
    await this.expirarVencidas();
    const e = new ColectorErrores();
    e.exigirId('nivel', filtros.nivel, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.lanzarSiHay();
    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      const p = patronLike(texto);
      filtro.agregar(
        "(CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ? OR c.documento LIKE ? OR c.email LIKE ? OR v.id_cliente_vip = ? OR c.id_cliente = ?)",
        p,
        p,
        p,
        formato.aEnteroONulo(texto) ?? 0,
        formato.aEnteroONulo(texto) ?? 0
      );
    }
    filtro.siHay(filtros.nivel, 'v.id_nivel = ?', Number(filtros.nivel));
    filtro.siHay(filtros.estado, 'v.estado = ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: 'c.primer_nombre, c.primer_apellido', query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => ClienteVip.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE v.id_cliente_vip = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE_VIP.NO_EXISTE(id));
    return ClienteVip.desdeFila(fila);
  }

  /** HU-50 esc. 2: estado, nivel, beneficios e historial de interacciones. */
  async obtenerDetalle(id) {
    await this.expirarVencidas();
    const vip = await this.obtenerPorId(id);
    const ingresos = await db.ejecutar('SELECT id_ingreso, fecha, hora, puerta_acceso FROM ingresos WHERE id_cliente = ? ORDER BY fecha DESC, hora DESC LIMIT 10', [vip.idCliente]);
    const reservas = await db.ejecutar('SELECT id_reserva, fecha, hora, tipo_espacio, estado FROM reservas WHERE id_cliente = ? ORDER BY fecha DESC LIMIT 10', [vip.idCliente]);
    const compras = await db.ejecutar('SELECT id_venta, fecha_venta, total, estado FROM ventas WHERE id_cliente = ? ORDER BY fecha_venta DESC LIMIT 10', [vip.idCliente]);
    const adjuntos = await db.ejecutar('SELECT * FROM adjuntos_vip WHERE id_cliente_vip = ? ORDER BY id_adjunto', [id]);
    const historial = await bitacora.listarPorEntidad(BITACORA.ENTIDAD_CLIENTE_VIP, id);
    return {
      ...vip.toJSON(),
      adjuntos: adjuntos.map((a) => ({ id: a.id_adjunto, url: a.url, nombreArchivo: a.nombre, formato: a.formato, tamanoBytes: a.tamano_bytes })),
      interacciones: {
        ingresos: ingresos.map((i) => ({ id: i.id_ingreso, fecha: fechas.aFechaISO(i.fecha), hora: fechas.aHoraCorta(i.hora), puerta: i.puerta_acceso })),
        reservas: reservas.map((r) => ({ id: r.id_reserva, fecha: fechas.aFechaISO(r.fecha), hora: fechas.aHoraCorta(r.hora), tipoEspacio: r.tipo_espacio, estado: r.estado })),
        compras: compras.map((v) => ({ id: v.id_venta, fecha: fechas.aFechaHoraISO(v.fecha_venta), total: Number(v.total), estado: v.estado }))
      },
      historial: historial.map((h) => h.toJSON())
    };
  }

  /** HU-51 · FR-004: nivel, fechas, observaciones y datos del cliente (excepto el identificador). */
  async actualizar(id, datos, autor) {
    const campos = formato.soloCamposPermitidos(datos, ['idNivel', 'fechaInicio', 'fechaFin', 'observaciones', 'cliente']);
    if (formato.estaVacio(campos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(['idNivel', 'fechaInicio', 'fechaFin', 'observaciones', 'cliente']));
    if (typeof campos.observaciones === 'string') campos.observaciones = formato.limpiarTexto(campos.observaciones);
    const e = new ColectorErrores();
    this.#validarCondicion(e, campos, false);
    e.lanzarSiHay('No se pudo actualizar el cliente VIP porque hay datos invalidos.');

    const actual = await this.obtenerPorId(id);
    const nivel = Object.hasOwn(campos, 'idNivel') ? await nivelVipService.obtenerActivo(Number(campos.idNivel)) : null;
    const inicio = campos.fechaInicio ?? actual.fechaInicio;
    const fin = Object.hasOwn(campos, 'fechaFin') ? campos.fechaFin : actual.fechaFin;
    if (fin && fin < inicio) throw AppError.validacion(MENSAJES.CLIENTE_VIP.FECHA_FIN, [{ campo: 'fechaFin', mensaje: MENSAJES.CLIENTE_VIP.FECHA_FIN }]);
    if (campos.cliente && typeof campos.cliente === 'object') await clienteService.actualizar(actual.idCliente, campos.cliente, autor);

    await db.conTransaccion(async (conexion) => {
      const vip = await this.obtenerParaEditar(conexion, id);
      const anterior = vip.aInstantanea();
      if (nivel !== null) vip.nivel = nivel;
      if (Object.hasOwn(campos, 'fechaInicio')) vip.fechaInicio = campos.fechaInicio;
      if (Object.hasOwn(campos, 'fechaFin')) vip.fechaFin = campos.fechaFin;
      if (Object.hasOwn(campos, 'observaciones')) vip.observaciones = campos.observaciones;
      vip.marcarActualizado();
      const f = vip.aFilaBaseDatos();
      await conexion.execute(
        'UPDATE clientes_vip SET id_nivel = ?, fecha_inicio = ?, fecha_fin = ?, observaciones = ?, fecha_actualizacion = ? WHERE id_cliente_vip = ?',
        [f.id_nivel, f.fecha_inicio, f.fecha_fin, f.observaciones, f.fecha_actualizacion, id]
      );
      await this.#bitacora(conexion, autor, BITACORA.ACTUALIZAR, BITACORA.ENTIDAD_CLIENTE_VIP, id, anterior, vip.aInstantanea());
    });
    return this.obtenerPorId(id);
  }

  /** HU-52 · FR-005: razon obligatoria al inactivar; auditoria (SC-001). */
  async cambiarEstado(id, datos, autor) {
    const motivo = typeof datos?.motivo === 'string' ? formato.limpiarTexto(datos.motivo) : datos?.motivo;
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, ESTADOS);
    if (datos?.estado === ESTADO.INACTIVO && !motivo) e.agregar('motivo', MENSAJES.CLIENTE_VIP.MOTIVO_REQUERIDO);
    else e.exigirTexto('motivo', motivo, { requerido: false, minimo: 3, maximo: 200 });
    e.lanzarSiHay();

    await db.conTransaccion(async (conexion) => {
      const vip = await this.obtenerParaEditar(conexion, id);
      const anterior = vip.estado;
      if (anterior === datos.estado) throw AppError.reglaNegocio(MENSAJES.CLIENTE_VIP.MISMO_ESTADO(anterior));
      if (datos.estado === ESTADO.ACTIVO) {
        await clienteService.verificarActivo(conexion, vip.idCliente);
        if (!vip.nivel.estaActivo()) throw AppError.reglaNegocio(MENSAJES.NIVEL_VIP.INACTIVO);
      }
      vip.cambiarEstado(datos.estado, motivo ?? null);
      vip.marcarActualizado();
      await this.#guardarEstado(conexion, vip);
      await this.#marcarClienteVip(conexion, vip.idCliente, vip.estaActiva());
      await this.#bitacora(conexion, autor, BITACORA.CAMBIAR_ESTADO, BITACORA.ENTIDAD_CLIENTE_VIP, id, { estado: anterior }, { estado: datos.estado, motivo: motivo ?? null });
    });
    return this.obtenerPorId(id);
  }

  /**
   * FR-008: beneficios vigentes del cliente. Sin condicion activa (o nivel
   * inactivo, o vencida) devuelve REGLAS_VIP.SIN_BENEFICIOS.
   */
  async beneficiosDe(idCliente, conexion = null) {
    const sql = `SELECT ${COLUMNAS} FROM ${DESDE} WHERE v.id_cliente = ?`;
    const fila = conexion ? (await conexion.execute(sql, [idCliente]))[0][0] : await db.obtenerUno(sql, [idCliente]);
    const vip = ClienteVip.desdeFila(fila);
    if (vip === null || !vip.estaActiva() || vip.estaVencida() || !vip.nivel.estaActivo()) return { ...REGLAS_VIP.SIN_BENEFICIOS };
    return vip.nivel.aBeneficios();
  }

  /** HU-53 · FR-006: ?desde&hasta (fecha de inicio), ?nivel, ?estado */
  async reporte(filtros = {}) {
    await this.expirarVencidas();
    const e = new ColectorErrores();
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirId('nivel', filtros.nivel, { requerido: false });
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'v.fecha_inicio >= ?');
    filtro.siHay(filtros.hasta, 'v.fecha_inicio <= ?');
    filtro.siHay(filtros.nivel, 'v.id_nivel = ?', Number(filtros.nivel));
    filtro.siHay(filtros.estado, 'v.estado = ?');
    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY n.nombre, c.primer_nombre`, filtro.parametros);
    const vips = filas.map((f) => ClienteVip.desdeFila(f));
    const porNivel = new Map();
    for (const v of vips) {
      const clave = v.nivel.id;
      if (!porNivel.has(clave)) porNivel.set(clave, { idNivel: clave, nivel: v.nivel.nombre, total: 0, activos: 0, inactivos: 0 });
      const g = porNivel.get(clave);
      g.total += 1;
      if (v.estaActiva()) g.activos += 1;
      else g.inactivos += 1;
    }
    return {
      total: vips.length,
      activos: vips.filter((v) => v.estaActiva()).length,
      inactivos: vips.filter((v) => !v.estaActiva()).length,
      porNivel: [...porNivel.values()],
      clientesVip: vips.map((v) => v.toJSON())
    };
  }

  #bitacora(conexion, autor, accion, entidad, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: autor?.id ?? null,
      modulo: BITACORA.MODULO_VIP,
      accion,
      entidad,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }
}

module.exports = new ClienteVipService();
