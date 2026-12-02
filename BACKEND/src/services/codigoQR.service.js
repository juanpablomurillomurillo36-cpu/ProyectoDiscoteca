/**
 * services/codigoQR.service.js
 * ---------------------------------------------------------------------
 * Codigos QR de los clientes (007 FR-007; 009 FR-003, FR-004, RN-16).
 *   generar(conexion, idCliente)  inactiva el QR activo anterior y crea uno nuevo
 *   activoDe(idCliente)           QR vigente o null
 *
 * Gestion de QR desde la puerta y el mostrador (spec 009, HU-55..HU-57)
 */

const db = require('../config/database');
const { CodigoQR } = require('../models/CodigoQR');
const { ESTADO, BITACORA } = require('../utils/constants');
const bitacora = require('./bitacora.service');
// Carga perezosa: cliente.service y clienteVip.service dependen de este service (ciclo de require).
const clienteService = () => require('./cliente.service');
const clienteVipService = () => require('./clienteVip.service');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');

/** Documento enmascarado para la pantalla de la puerta: solo los 4 ultimos digitos. */
function ocultarDocumento(documento) {
  const texto = String(documento ?? '');
  return texto.length <= 4 ? texto : `${'*'.repeat(texto.length - 4)}${texto.slice(-4)}`;
}

class CodigoQRService {
  /** RN-16: generar un QR nuevo inactiva el anterior del mismo cliente. */
  async generar(conexion, idCliente) {
    const [activos] = await conexion.execute('SELECT * FROM codigos_qr WHERE id_cliente = ? AND estado = ? FOR UPDATE', [idCliente, ESTADO.ACTIVO]);
    for (const anterior of activos.map((fila) => CodigoQR.desdeFila(fila))) {
      anterior.desactivar();
      const fa = anterior.aFilaBaseDatos();
      await conexion.execute('UPDATE codigos_qr SET estado = ?, desactivado_en = ? WHERE id_qr = ?', [fa.estado, fa.desactivado_en, anterior.id]);
    }
    const qr = new CodigoQR({ idCliente });
    const f = qr.aFilaBaseDatos();
    const [r] = await conexion.execute('INSERT INTO codigos_qr (id_cliente, token, estado, generado_en) VALUES (?, ?, ?, ?)', [
      f.id_cliente,
      f.token,
      f.estado,
      f.generado_en
    ]);
    qr.id = r.insertId;
    return qr;
  }

  async activoDe(idCliente) {
    const fila = await db.obtenerUno('SELECT * FROM codigos_qr WHERE id_cliente = ? AND estado = ? ORDER BY id_qr DESC LIMIT 1', [
      idCliente,
      ESTADO.ACTIVO
    ]);
    return CodigoQR.desdeFila(fila);
  }

  // ================================================================ Gestion de QR desde la puerta y el mostrador (spec 009, HU-55..HU-57)

  /** HU-56 esc. 2 · FR-004, RN-16 */
  async regenerar(idCliente, usuario) {
    await clienteService().obtenerPorId(idCliente);
    const qr = await db.conTransaccion(async (conexion) => {
      const nuevo = await this.generar(conexion, idCliente);
      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_INGRESOS,
        accion: BITACORA.GENERAR_QR,
        entidad: BITACORA.ENTIDAD_QR,
        idEntidad: nuevo.id,
        valorNuevo: { idCliente, estado: ESTADO.ACTIVO }
      });
      return nuevo;
    });
    return qr;
  }

  /** HU-56 · FR-004: desactivar (un QR inactivo no se reactiva). */
  async cambiarEstado(idQr, datos, usuario) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', datos?.estado, [ESTADO.ACTIVO, ESTADO.INACTIVO]);
    e.lanzarSiHay();
    if (datos.estado === ESTADO.ACTIVO) throw AppError.reglaNegocio(MENSAJES.INGRESO.QR_SOLO_INACTIVAR);
    return db.conTransaccion(async (conexion) => {
      const [filas] = await conexion.execute('SELECT * FROM codigos_qr WHERE id_qr = ? FOR UPDATE', [idQr]);
      const qr = CodigoQR.desdeFila(filas[0]);
      if (qr === null) throw AppError.noEncontrado(MENSAJES.INGRESO.QR_NO_EXISTE(idQr));
      if (!qr.estaActivo()) throw AppError.reglaNegocio(MENSAJES.INGRESO.QR_YA_INACTIVO);
      qr.desactivar();
      const f = qr.aFilaBaseDatos();
      await conexion.execute('UPDATE codigos_qr SET estado = ?, desactivado_en = ? WHERE id_qr = ?', [f.estado, f.desactivado_en, idQr]);
      await bitacora.registrar(conexion, {
        idUsuario: usuario.id,
        modulo: BITACORA.MODULO_INGRESOS,
        accion: BITACORA.CAMBIAR_ESTADO,
        entidad: BITACORA.ENTIDAD_QR,
        idEntidad: idQr,
        valorAnterior: { estado: ESTADO.ACTIVO },
        valorNuevo: { estado: ESTADO.INACTIVO }
      });
      return qr;
    });
  }

  /** HU-56 esc. 3: cliente, fecha de generacion y estado. */
  async listar(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, [ESTADO.ACTIVO, ESTADO.INACTIVO], { requerido: false });
    e.exigirId('cliente', filtros.cliente, { requerido: false });
    e.lanzarSiHay();
    const filtro = new FiltroSQL();
    filtro.siHay(filtros.estado, 'q.estado = ?');
    filtro.siHay(filtros.cliente, 'q.id_cliente = ?', Number(filtros.cliente));
    const texto = formato.limpiarTexto(filtros.q);
    if (texto !== null) filtro.agregar("(CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ? OR c.documento LIKE ?)", patronLike(texto), patronLike(texto));
    const pagina = await listarPaginado({
      select: 'q.*, c.primer_nombre, c.primer_apellido, c.documento',
      desde: 'codigos_qr q INNER JOIN clientes c ON c.id_cliente = q.id_cliente',
      filtro,
      orden: 'q.generado_en DESC, q.id_qr DESC',
      query: filtros
    });
    return {
      ...pagina,
      datos: pagina.filas.map((f) => ({
        ...CodigoQR.desdeFila(f).toJSON(),
        cliente: { id: f.id_cliente, nombreCompleto: `${f.primer_nombre} ${f.primer_apellido}`, numeroDocumento: ocultarDocumento(f.documento) }
      }))
    };
  }

  /** HU-57 · FR-005: sin registrar ingreso. */
  async consultarPorToken(token) {
    const fila = await db.obtenerUno('SELECT * FROM codigos_qr WHERE token = ?', [String(token ?? '').trim().toLowerCase()]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.INGRESO.QR_NO_VALIDO);
    const qr = CodigoQR.desdeFila(fila);
    const cliente = await clienteService().obtenerPorId(qr.idCliente);
    const beneficios = await clienteVipService().beneficiosDe(cliente.id);
    const json = cliente.toJSON();
    return {
      qr: { id: qr.id, estado: qr.toJSON().estado, generadoEn: qr.toJSON().generadoEn },
      cliente: {
        id: json.id,
        nombreCompleto: json.nombreCompleto,
        numeroDocumento: ocultarDocumento(json.numeroDocumento),
        edad: json.fechaNacimiento ? fechas.edadEn(json.fechaNacimiento) : null,
        mayorDeEdad: cliente.esMayorDeEdad(),
        foto: null,
        esVip: beneficios.esVip,
        nivelVip: beneficios.nivel,
        estado: json.estado,
        fechaRegistro: json.fechaCreacion
      }
    };
  }
}

module.exports = new CodigoQRService();
