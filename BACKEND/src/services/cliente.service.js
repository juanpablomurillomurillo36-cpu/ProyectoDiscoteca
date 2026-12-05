/**
 * services/cliente.service.js
 * ---------------------------------------------------------------------
 * Clientes (spec 007):
 *  HU-42 registrar (FR-005..FR-007, RN-02, RN-12)    HU-43 consultar (FR-008)
 *  HU-44 actualizar (FR-009)                         HU-45 estado (FR-010, RN-13)
 *  HU-46 reporte (FR-011)                            HU-47 registro en linea (FR-012, FR-013)
 *  HU-48 mi perfil y mi QR (FR-014, FR-015)
 * HistorialCliente = bitacora (entidad 'cliente').
 *
 * Indicador de desempeno (spec 020)
 */

const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { Cliente } = require('../models/Cliente');
const { Usuario } = require('../models/Usuario');
const bitacora = require('./bitacora.service');
const usuarioService = require('./usuario.service');
const accesoService = require('./acceso.service');
const categoriaService = require('./categoriaCliente.service');
const codigoQRService = require('./codigoQR.service');
const notificador = require('../utils/notificador');
const ubicaciones = require('../utils/ubicaciones');
const formato = require('../utils/formato');
const fechas = require('../utils/fechas');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { firmarToken } = require('../middleware/autenticacion');
const { ESTADO, ESTADOS, REGLAS_CLIENTE: R, REGLAS_USUARIO, ROLES_SISTEMA, REGLAS_ACCESO, BITACORA } = require('../utils/constants');
const { rangoIndicador, ordenSql, NOCHE_VENTA } = require('../utils/indicadores');

const COLUMNAS = 'c.*, cc.nombre AS nombre_categoria';
const DESDE = 'clientes c INNER JOIN categoria_cliente cc ON cc.id_categoria_cliente = c.id_categoria_cliente';

class ClienteService {
  #ordenes = {
    nombre: 'c.primer_nombre ASC, c.primer_apellido ASC',
    '-nombre': 'c.primer_nombre DESC, c.primer_apellido DESC',
    fechaCreacion: 'c.fecha_creacion ASC, c.id_cliente ASC',
    '-fechaCreacion': 'c.fecha_creacion DESC, c.id_cliente DESC',
    documento: 'c.documento ASC'
  };

  // ---------------------------------------------------------------- privados
  #normalizar(datosCrudos, campos) {
    const datos = formato.soloCamposPermitidos(datosCrudos, campos);
    for (const [campo, valor] of Object.entries(datos)) {
      if (typeof valor === 'string' && campo !== 'contrasena') datos[campo] = formato.limpiarTexto(valor);
    }
    if (typeof datos.correo === 'string') datos.correo = datos.correo.toLowerCase();
    if (typeof datos.tipoDocumento === 'string') datos.tipoDocumento = datos.tipoDocumento.toUpperCase();
    // 2026-12-05: la ciudad ya no se escribe; se rechaza para que se elija el municipio de la lista.
    if (campos.includes('codigoMunicipio') && datosCrudos && Object.hasOwn(datosCrudos, 'ciudad')) datos.ciudad = datosCrudos.ciudad;
    return datos;
  }

  /** Validaciones HU-42 (todas al crear; las enviadas al actualizar). */
  #validar(e, datos, { creando, exigirCorreo = false }) {
    const hay = (campo) => creando || Object.hasOwn(datos, campo);
    if (hay('tipoDocumento')) e.exigirValorDeLista('tipoDocumento', datos.tipoDocumento, R.TIPOS_DOCUMENTO, { requerido: false });
    if (hay('numeroDocumento')) e.exigirTexto('numeroDocumento', datos.numeroDocumento, { minimo: 5, maximo: 15, patron: R.PATRON_DOCUMENTO, ejemplo: '1037111222' });
    if (hay('primerNombre')) e.exigirTexto('primerNombre', datos.primerNombre, { minimo: 2, maximo: 45 });
    if (hay('segundoNombre')) e.exigirTexto('segundoNombre', datos.segundoNombre, { requerido: false, maximo: 45 });
    if (hay('primerApellido')) e.exigirTexto('primerApellido', datos.primerApellido, { minimo: 2, maximo: 45 });
    if (hay('segundoApellido')) e.exigirTexto('segundoApellido', datos.segundoApellido, { requerido: false, maximo: 45 });
    if (hay('fechaNacimiento')) {
      e.exigirFecha('fechaNacimiento', datos.fechaNacimiento);
      if (!e.tieneError('fechaNacimiento') && !Cliente.esMayorDeEdad(datos.fechaNacimiento)) e.agregar('fechaNacimiento', MENSAJES.CLIENTE.MENOR_DE_EDAD);
    }
    if (hay('correo')) e.exigirEmail('correo', datos.correo, { requerido: exigirCorreo, maximo: 100 });
    // 2026-12-05: el telefono es obligatorio (al crear y no se puede borrar al actualizar).
    if (hay('telefono')) e.exigirTexto('telefono', datos.telefono, { patron: R.PATRON_TELEFONO, ejemplo: '10 digitos' });
    if (hay('direccion')) e.exigirTexto('direccion', datos.direccion, { requerido: false, maximo: 120 });
    if (Object.hasOwn(datos, 'ciudad')) e.agregar('ciudad', MENSAJES.CLIENTE.CIUDAD_DE_LISTA);
    if (Object.hasOwn(datos, 'codigoMunicipio') && datos.codigoMunicipio !== null && datos.codigoMunicipio !== '' && ubicaciones.municipio(datos.codigoMunicipio) === null) {
      e.agregar('codigoMunicipio', MENSAJES.CLIENTE.CIUDAD_DE_LISTA);
    }
    if (hay('genero')) e.exigirTexto('genero', datos.genero, { requerido: false, maximo: 20 });
    if (hay('aceptaPromociones')) e.exigirBooleano('aceptaPromociones', datos.aceptaPromociones, { requerido: false });
  }

  /** RNF-PRI-01: autorizacion de tratamiento de datos obligatoria al registrar. */
  #exigirAutorizacion(e, aceptaDatos) {
    if (aceptaDatos !== true) e.agregar('aceptaDatos', MENSAJES.CLIENTE.SIN_AUTORIZACION);
  }

  async #verificarDocumento(numeroDocumento, idExcluido = 0) {
    const fila = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE documento = ? AND id_cliente <> ?', [numeroDocumento, idExcluido]);
    if (fila !== null) throw AppError.conflicto(MENSAJES.CLIENTE.DOCUMENTO_DUPLICADO);
  }

  /** El correo es unico entre clientes y, si el cliente tiene cuenta, entre usuarios. */
  async #verificarCorreo(correo, { idCliente = 0, idUsuario = 0 } = {}) {
    if (!correo) return;
    const enClientes = await db.obtenerUno('SELECT id_cliente FROM clientes WHERE email = ? AND id_cliente <> ?', [correo, idCliente]);
    const enUsuarios = await db.obtenerUno('SELECT id_usuario FROM usuarios WHERE email = ? AND id_usuario <> ?', [correo, idUsuario ?? 0]);
    if (enClientes !== null || enUsuarios !== null) throw AppError.conflicto(MENSAJES.CLIENTE.CORREO_DUPLICADO);
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_cliente = ? FOR UPDATE`, [id]);
    if (filas.length === 0) throw AppError.noEncontrado(MENSAJES.CLIENTE.NO_EXISTE(id));
    return Cliente.desdeFila(filas[0]);
  }

  async #insertar(conexion, cliente) {
    const f = cliente.aFilaBaseDatos();
    const columnas = Object.keys(f).filter((c) => c !== 'fecha_actualizacion');
    const [r] = await conexion.execute(
      `INSERT INTO clientes (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`,
      columnas.map((c) => f[c])
    );
    cliente.id = r.insertId;
    return cliente;
  }

  async #guardarCambios(conexion, cliente) {
    const f = cliente.aFilaBaseDatos();
    const columnas = [
      'tipo_documento', 'documento', 'primer_nombre', 'segundo_nombre', 'primer_apellido', 'segundo_apellido', 'fecha_nacimiento',
      'email', 'telefono', 'direccion', 'ciudad', 'departamento', 'codigo_municipio', 'genero', 'id_categoria_cliente', 'acepta_promociones', 'id_usuario', 'fecha_actualizacion'
    ];
    await conexion.execute(`UPDATE clientes SET ${columnas.map((c) => `${c} = ?`).join(', ')} WHERE id_cliente = ?`, [
      ...columnas.map((c) => f[c]),
      cliente.id
    ]);
  }

  /** El correo y el telefono del cliente con cuenta tambien son los de su usuario. */
  async #sincronizarUsuario(conexion, idUsuario, datos) {
    if (!Object.hasOwn(datos, 'correo') && !Object.hasOwn(datos, 'telefono')) return;
    const usuario = await usuarioService.obtenerParaEditar(conexion, idUsuario);
    if (Object.hasOwn(datos, 'correo')) usuario.correo = datos.correo;
    if (Object.hasOwn(datos, 'telefono')) usuario.telefono = datos.telefono;
    usuario.marcarActualizado();
    await usuarioService.guardarContacto(conexion, usuario);
  }

  #bitacora(conexion, idAutor, accion, id, anterior, nuevo) {
    return bitacora.registrar(conexion, {
      idUsuario: idAutor,
      modulo: BITACORA.MODULO_CLIENTES,
      accion,
      entidad: BITACORA.ENTIDAD_CLIENTE,
      idEntidad: id,
      valorAnterior: anterior,
      valorNuevo: nuevo
    });
  }

  /** Nombre de usuario unico derivado del correo (HU-47 no lo pide). */
  async #nombreUsuarioLibre(conexion, correo) {
    const base = correo.split('@')[0].replace(/[^A-Za-z0-9._]/g, '').slice(0, 24).padEnd(4, '0');
    for (let i = 0; i < 50; i += 1) {
      const candidato = i === 0 ? base : `${base}${i}`;
      const [filas] = await conexion.execute('SELECT 1 FROM usuarios WHERE nombre_usuario = ?', [candidato]);
      if (filas.length === 0) return candidato;
    }
    return `${base}${Date.now() % 100000}`;
  }

  /**
   * 2026-12-05: los ingresos que la persona hizo con el registro rapido en puerta (mismo
   * documento, sin cuenta) pasan al cliente. Corre en la transaccion que crea al cliente.
   * @returns {Promise<number>} ingresos vinculados
   */
  async #vincularIngresosDePuerta(conexion, cliente) {
    const [personas] = await conexion.execute('SELECT id_persona FROM personas_ingreso WHERE documento = ? AND id_cliente IS NULL FOR UPDATE', [cliente.numeroDocumento]);
    if (personas.length === 0) return 0;
    const idPersona = personas[0].id_persona;
    const [r] = await conexion.execute('UPDATE ingresos SET id_cliente = ? WHERE id_persona = ? AND id_cliente IS NULL', [cliente.id, idPersona]);
    await conexion.execute('UPDATE personas_ingreso SET id_cliente = ? WHERE id_persona = ?', [cliente.id, idPersona]);
    return r.affectedRows;
  }

  /** Contrasena temporal que cumple la politica (mayuscula, minuscula, numero y simbolo). */
  #contrasenaTemporal() {
    const elegir = (texto) => texto[crypto.randomInt(texto.length)];
    const base = [elegir('ABCDEFGHJKLMNPQRSTUVWXYZ'), elegir('abcdefghijkmnpqrstuvwxyz'), elegir('23456789'), elegir('*#$%&!?')];
    while (base.length < 12) base.push(elegir('ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'));
    for (let i = base.length - 1; i > 0; i -= 1) {
      const j = crypto.randomInt(i + 1);
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base.join('');
  }

  /** Usuario con rol Cliente para la ficha (lo usan crear y el registro en linea). */
  async #crearCuenta(conexion, datos, hash) {
    const rol = await db.obtenerUno("SELECT id_rol FROM roles WHERE nombre_rol = ? AND estado = 'activo'", [ROLES_SISTEMA.CLIENTE]);
    const cuenta = Usuario.desdeJSON({
      idRol: rol.id_rol,
      nombreUsuario: await this.#nombreUsuarioLibre(conexion, datos.correo),
      primerNombre: datos.primerNombre,
      segundoNombre: datos.segundoNombre,
      primerApellido: datos.primerApellido,
      segundoApellido: datos.segundoApellido,
      correo: datos.correo,
      telefono: datos.telefono,
      estado: ESTADO.ACTIVO
    });
    cuenta.contrasenaHash = hash;
    await usuarioService.insertarFila(conexion, cuenta);
    return cuenta;
  }

  // ---------------------------------------------------------------- publicos
  /**
   * HU-42 · FR-005..FR-007. 2026-12-05: registrar un cliente crea tambien su cuenta (rol Cliente)
   * con una contrasena temporal que se envia a su correo junto con el usuario; sus ingresos del
   * registro rapido (mismo documento) pasan a el.
   */
  async crear(datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos, [...Cliente.CAMPOS_EDITABLES, 'aceptaDatos']);
    const e = new ColectorErrores();
    this.#validar(e, datos, { creando: true, exigirCorreo: true });
    e.exigirId('idCategoria', datos.idCategoria);
    this.#exigirAutorizacion(e, datosCrudos?.aceptaDatos);
    e.lanzarSiHay('No se pudo registrar el cliente porque hay datos invalidos.');

    await categoriaService.verificarAsignable(Number(datos.idCategoria));
    await this.#verificarDocumento(datos.numeroDocumento);
    await this.#verificarCorreo(datos.correo);

    const contrasena = this.#contrasenaTemporal();
    const hash = await bcrypt.hash(contrasena, REGLAS_USUARIO.COSTO_BCRYPT);
    const cliente = Cliente.desdeJSON({ ...datos, aceptaDatos: true, aceptaPromociones: datos.aceptaPromociones === true });
    const { cuenta, ingresosVinculados } = await db.conTransaccion(async (conexion) => {
      const nueva = await this.#crearCuenta(conexion, datos, hash);
      cliente.idUsuario = nueva.id;
      await this.#insertar(conexion, cliente);
      const qr = await codigoQRService.generar(conexion, cliente.id);
      const vinculados = await this.#vincularIngresosDePuerta(conexion, cliente);
      await this.#bitacora(conexion, autor.id, BITACORA.CREAR, cliente.id, null, { ...cliente.aInstantanea(), qr: qr.id, idUsuario: nueva.id, ingresosVinculados: vinculados });
      return { cuenta: nueva, ingresosVinculados: vinculados };
    });

    await notificador.enviar({
      para: [datos.correo],
      asunto: MENSAJES.CLIENTE.CORREO_CUENTA_ASUNTO,
      texto: MENSAJES.CLIENTE.CORREO_CUENTA_TEXTO(datos.primerNombre, cuenta.nombreUsuario, contrasena)
    });
    return { ...(await this.obtenerDetalle(cliente.id)), cuenta: { usuario: cuenta.nombreUsuario, correoEnviadoA: datos.correo }, ingresosVinculados };
  }

  /** HU-43 · FR-008: ?q (nombre, documento, id o correo), ?categoria, ?vip, ?estado, ?sort */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombre';
    const e = new ColectorErrores();
    e.exigirValorDeLista('sort', sort, R.ORDENES);
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirValorDeLista('vip', filtros.vip, ['true', 'false'], { requerido: false });
    e.exigirId('categoria', filtros.categoria, { requerido: false });
    e.lanzarSiHay();

    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      const p = patronLike(texto);
      filtro.agregar(
        `(CONCAT_WS(' ', c.primer_nombre, c.segundo_nombre, c.primer_apellido, c.segundo_apellido) LIKE ? OR c.documento LIKE ? OR c.email LIKE ? OR c.id_cliente = ?)`,
        p,
        p,
        p,
        formato.aEnteroONulo(texto) ?? 0
      );
    }
    filtro.siHay(filtros.categoria, 'c.id_categoria_cliente = ?', Number(filtros.categoria));
    filtro.siHay(filtros.vip, 'c.es_vip = ?', filtros.vip === 'true' ? 1 : 0);
    filtro.siHay(filtros.estado, 'c.estado = ?');
    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((f) => Cliente.desdeFila(f)), busqueda: texto };
  }

  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_cliente = ?`, [id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.NO_EXISTE(id));
    return Cliente.desdeFila(fila);
  }

  /** HU-43 esc. 2: datos, QR, ultimos ingresos, saldo de puntos e historial. */
  async obtenerDetalle(id) {
    const cliente = await this.obtenerPorId(id);
    const qr = await codigoQRService.activoDe(id);
    const ingresos = await db.ejecutar(
      'SELECT id_ingreso, fecha, hora, puerta_acceso, estado FROM ingresos WHERE id_cliente = ? ORDER BY fecha DESC, hora DESC LIMIT 5',
      [id]
    );
    const historial = await bitacora.listarPorEntidad(BITACORA.ENTIDAD_CLIENTE, id);
    return {
      ...cliente.toJSON(),
      qr: qr === null ? null : qr.toJSON(),
      ultimosIngresos: ingresos.map((i) => ({ id: i.id_ingreso, fecha: fechas.aFechaISO(i.fecha), hora: fechas.aHoraCorta(i.hora), puerta: i.puerta_acceso, estado: i.estado })),
      historial: historial.map((h) => h.toJSON())
    };
  }

  /** HU-44 · FR-009 */
  async actualizar(id, datosCrudos, autor) {
    const datos = this.#normalizar(datosCrudos, Cliente.CAMPOS_EDITABLES);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Cliente.CAMPOS_EDITABLES));
    const e = new ColectorErrores();
    this.#validar(e, datos, { creando: false });
    if (Object.hasOwn(datos, 'idCategoria')) e.exigirId('idCategoria', datos.idCategoria);
    e.lanzarSiHay('No se pudo actualizar el cliente porque hay datos invalidos.');

    const actual = await this.obtenerPorId(id);
    if (Object.hasOwn(datos, 'idCategoria') && Number(datos.idCategoria) !== actual.idCategoria) await categoriaService.verificarAsignable(Number(datos.idCategoria));
    if (Object.hasOwn(datos, 'numeroDocumento')) await this.#verificarDocumento(datos.numeroDocumento, id);
    if (Object.hasOwn(datos, 'correo')) await this.#verificarCorreo(datos.correo, { idCliente: id, idUsuario: actual.idUsuario });

    await db.conTransaccion(async (conexion) => {
      const cliente = await this.#obtenerParaEditar(conexion, id);
      const anterior = cliente.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) cliente[campo] = valor;
      cliente.marcarActualizado();
      await this.#guardarCambios(conexion, cliente);
      if (Object.hasOwn(datos, 'correo') && cliente.tieneCuenta() && datos.correo) {
        await this.#sincronizarUsuario(conexion, cliente.idUsuario, { correo: datos.correo });
      }
      const nuevo = cliente.aInstantanea();
      const cambiados = Object.keys(datos).filter((c) => anterior[c] !== nuevo[c]);
      await this.#bitacora(
        conexion,
        autor.id,
        BITACORA.ACTUALIZAR,
        id,
        Object.fromEntries(cambiados.map((c) => [c, anterior[c]])),
        Object.fromEntries(cambiados.map((c) => [c, nuevo[c]]))
      );
    });
    return this.obtenerPorId(id);
  }

  /** HU-45 · FR-010, RN-13: el QR deja de permitir el ingreso (009 valida el estado). */
  async cambiarEstado(id, estado, autor) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', estado, ESTADOS);
    e.lanzarSiHay();
    await db.conTransaccion(async (conexion) => {
      const cliente = await this.#obtenerParaEditar(conexion, id);
      const anterior = cliente.estado;
      if (anterior === estado) throw AppError.reglaNegocio(MENSAJES.CLIENTE.MISMO_ESTADO(estado));
      cliente.cambiarEstado(estado);
      cliente.marcarActualizado();
      const f = cliente.aFilaBaseDatos();
      await conexion.execute('UPDATE clientes SET estado = ?, fecha_actualizacion = ? WHERE id_cliente = ?', [f.estado, f.fecha_actualizacion, id]);
      await this.#bitacora(conexion, autor.id, BITACORA.CAMBIAR_ESTADO, id, { estado: anterior }, { estado });
    });
    return this.obtenerPorId(id);
  }

  /**
   * RN-13: lo usan ingresos (009), reservas (013), pedidos (016) y puntos (019).
   * Bloquea la fila del cliente en la transaccion que llama.
   */
  /** Lectura bloqueada (FOR UPDATE) para que otro service modifique el cliente en su transaccion. */
  async obtenerParaEditar(conexion, id) {
    return this.#obtenerParaEditar(conexion, id);
  }

  /** Guarda las marcas del objeto Cliente: VIP (008), datos (RNF-PRI-01) y promociones (018). */
  async guardarMarcas(conexion, cliente) {
    const f = cliente.aFilaBaseDatos();
    await conexion.execute('UPDATE clientes SET es_vip = ?, acepta_datos = ?, acepta_promociones = ? WHERE id_cliente = ?', [
      f.es_vip,
      f.acepta_datos,
      f.acepta_promociones,
      cliente.id
    ]);
  }

  async verificarActivo(conexion, idCliente, campo = 'idCliente') {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_cliente = ? FOR UPDATE`, [idCliente]);
    if (filas.length === 0) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo, mensaje: MENSAJES.CLIENTE.NO_EXISTE(idCliente) }]);
    }
    const cliente = Cliente.desdeFila(filas[0]);
    if (!cliente.estaActivo()) throw AppError.reglaNegocio(MENSAJES.CLIENTE.INACTIVO);
    return cliente;
  }

  /** HU-46 · FR-011: ?estado&categoria&vip&desde&hasta&nombre */
  async reporte(filtros = {}) {
    const e = new ColectorErrores();
    e.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    e.exigirValorDeLista('vip', filtros.vip, ['true', 'false'], { requerido: false });
    e.exigirId('categoria', filtros.categoria, { requerido: false });
    e.exigirRangoFechas(filtros.desde, filtros.hasta);
    e.exigirFormatoJSON(filtros.formato);
    e.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.estado, 'c.estado = ?');
    filtro.siHay(filtros.categoria, 'c.id_categoria_cliente = ?', Number(filtros.categoria));
    filtro.siHay(filtros.vip, 'c.es_vip = ?', filtros.vip === 'true' ? 1 : 0);
    filtro.siHay(filtros.desde, 'DATE(c.fecha_creacion) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(c.fecha_creacion) <= ?');
    const nombre = formato.limpiarTexto(filtros.nombre);
    filtro.siHay(nombre, "CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) LIKE ?", patronLike(nombre));

    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY cc.nombre, c.primer_nombre`, filtro.parametros);
    const clientes = filas.map((f) => Cliente.desdeFila(f));
    const porCategoria = new Map();
    for (const c of clientes) {
      const json = c.toJSON();
      if (!porCategoria.has(c.idCategoria)) porCategoria.set(c.idCategoria, { idCategoria: c.idCategoria, categoria: json.categoria.nombre, total: 0, vip: 0, activos: 0 });
      const g = porCategoria.get(c.idCategoria);
      g.total += 1;
      if (c.esVip) g.vip += 1;
      if (c.estaActivo()) g.activos += 1;
    }
    return {
      total: clientes.length,
      totalesPorCategoria: [...porCategoria.values()],
      clientes: clientes.map((c) => {
        const j = c.toJSON();
        return {
          id: j.id,
          nombreCompleto: j.nombreCompleto,
          tipoDocumento: j.tipoDocumento,
          numeroDocumento: j.numeroDocumento,
          correo: j.correo,
          telefono: j.telefono,
          categoria: j.categoria.nombre,
          esVip: j.esVip,
          estado: j.estado,
          fechaCreacion: j.fechaCreacion
        };
      })
    };
  }

  /**
   * HU-47 · FR-012, FR-013: cuenta de Cliente. Si ya hay una ficha con ese
   * documento y sin usuario (registrada en la puerta), se vincula.
   */
  async registrarEnLinea(datosCrudos, contexto = {}) {
    const datos = this.#normalizar(datosCrudos, [...Cliente.CAMPOS_EDITABLES.filter((c) => c !== 'idCategoria'), 'contrasena', 'aceptaDatos']);
    const e = new ColectorErrores();
    this.#validar(e, datos, { creando: true, exigirCorreo: true });
    e.exigirContrasena('contrasena', datosCrudos?.contrasena);
    this.#exigirAutorizacion(e, datosCrudos?.aceptaDatos);
    e.lanzarSiHay('No se pudo crear la cuenta porque hay datos invalidos.');

    const existente = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.documento = ?`, [datos.numeroDocumento]);
    const ficha = Cliente.desdeFila(existente);
    if (ficha !== null && ficha.tieneCuenta()) throw AppError.conflicto(MENSAJES.CLIENTE.CUENTA_EXISTENTE);
    if (ficha !== null && !ficha.estaActivo()) throw AppError.reglaNegocio(MENSAJES.CLIENTE.INACTIVO);
    await this.#verificarCorreo(datos.correo, { idCliente: ficha?.id ?? 0 });

    const categoria = ficha === null ? await categoriaService.porDefecto() : null;
    const hash = await bcrypt.hash(datosCrudos.contrasena, REGLAS_USUARIO.COSTO_BCRYPT);

    const { cliente, qr, idUsuario } = await db.conTransaccion(async (conexion) => {
      const cuenta = await this.#crearCuenta(conexion, datos, hash);
      const idUsuarioNuevo = cuenta.id;

      let c;
      let codigo;
      if (ficha !== null) {
        // FR-013: vincular la ficha existente y completar sus datos de contacto.
        c = await this.#obtenerParaEditar(conexion, ficha.id);
        const anterior = c.aInstantanea();
        c.idUsuario = idUsuarioNuevo;
        for (const campo of ['correo', 'telefono', 'direccion', 'codigoMunicipio', 'genero', 'aceptaPromociones']) {
          if (Object.hasOwn(datos, campo) && datos[campo] !== undefined) c[campo] = datos[campo];
        }
        c.marcarActualizado();
        await this.#guardarCambios(conexion, c);
        c.aceptarTratamientoDatos();
        await this.guardarMarcas(conexion, c);
        codigo = await codigoQRService.activoDe(c.id);
        if (codigo === null) codigo = await codigoQRService.generar(conexion, c.id);
        await this.#bitacora(conexion, idUsuarioNuevo, BITACORA.VINCULAR_CUENTA, c.id, anterior, { ...c.aInstantanea(), idUsuario: idUsuarioNuevo });
      } else {
        c = Cliente.desdeJSON({ ...datos, idUsuario: idUsuarioNuevo, idCategoria: categoria.id, aceptaDatos: true, aceptaPromociones: datos.aceptaPromociones === true });
        await this.#insertar(conexion, c);
        codigo = await codigoQRService.generar(conexion, c.id);
        await this.#bitacora(conexion, idUsuarioNuevo, BITACORA.REGISTRO_EN_LINEA, c.id, null, c.aInstantanea());
      }
      await this.#vincularIngresosDePuerta(conexion, c);
      await accesoService.registrar({ idUsuario: idUsuarioNuevo, usuarioIngresado: datos.correo, tipoAccion: 'registro', exitoso: true, contexto: { ip: contexto.ip ?? null, tipoDispositivo: null } }, conexion);
      return { cliente: c, qr: codigo, idUsuario: idUsuarioNuevo };
    });

    await notificador.enviar({
      para: [datos.correo],
      asunto: MENSAJES.CLIENTE.CORREO_BIENVENIDA_ASUNTO,
      texto: MENSAJES.CLIENTE.CORREO_BIENVENIDA_TEXTO(datos.primerNombre)
    });

    return {
      cliente: await this.obtenerPorId(cliente.id),
      qr,
      vinculada: ficha !== null,
      sesion: { token: firmarToken(idUsuario), tipo: 'Bearer', pantallaInicial: REGLAS_ACCESO.PANTALLA_POR_ROL[ROLES_SISTEMA.CLIENTE] }
    };
  }

  /** Ficha del cliente del usuario autenticado (HU-48). */
  async #fichaDe(usuario) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE c.id_usuario = ?`, [usuario.id]);
    if (fila === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_FICHA);
    return Cliente.desdeFila(fila);
  }

  /** HU-48 · RNF-PRI-02: solo su propia informacion. */
  async miPerfil(usuario) {
    const ficha = await this.#fichaDe(usuario);
    return this.obtenerDetalle(ficha.id);
  }

  /** HU-48 · FR-014: no se cambia documento ni fecha de nacimiento. */
  async actualizarMiPerfil(usuario, datosCrudos) {
    for (const campo of ['numeroDocumento', 'tipoDocumento', 'fechaNacimiento']) {
      if (datosCrudos && Object.hasOwn(datosCrudos, campo)) {
        throw AppError.validacion(MENSAJES.CLIENTE.NO_MODIFICABLE(campo), [{ campo, mensaje: MENSAJES.CLIENTE.NO_MODIFICABLE(campo) }]);
      }
    }
    const datos = this.#normalizar(datosCrudos, Cliente.CAMPOS_PERFIL);
    if (formato.estaVacio(datos)) throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(Cliente.CAMPOS_PERFIL));
    const e = new ColectorErrores();
    this.#validar(e, datos, { creando: false, exigirCorreo: true });
    e.lanzarSiHay();

    const ficha = await this.#fichaDe(usuario);
    if (Object.hasOwn(datos, 'correo')) await this.#verificarCorreo(datos.correo, { idCliente: ficha.id, idUsuario: usuario.id });
    await db.conTransaccion(async (conexion) => {
      const cliente = await this.#obtenerParaEditar(conexion, ficha.id);
      const anterior = cliente.aInstantanea();
      for (const [campo, valor] of Object.entries(datos)) cliente[campo] = valor;
      cliente.marcarActualizado();
      await this.#guardarCambios(conexion, cliente);
      await this.#sincronizarUsuario(conexion, usuario.id, datos);
      await this.#bitacora(conexion, usuario.id, BITACORA.ACTUALIZAR, ficha.id, anterior, cliente.aInstantanea());
    });
    return this.obtenerPorId(ficha.id);
  }

  /** HU-48 esc. 2 · FR-015 */
  async miQr(usuario) {
    const ficha = await this.#fichaDe(usuario);
    const qr = await codigoQRService.activoDe(ficha.id);
    if (qr === null) throw AppError.noEncontrado(MENSAJES.CLIENTE.SIN_QR);
    return { cliente: ficha.aResumen(), qr };
  }

  // ================================================================ Indicador de desempeno (spec 020)

  // ---------------------------------------------------------------- HU-140
  /** HU-140 · FR-001: top 10 VIP y top 10 generales por gasto (ventas pagadas), con visitas. */
  async topClientes(filtros = {}) {
    const r = rangoIndicador(filtros);
    const sql = (vip) => `
      SELECT c.id_cliente, CONCAT_WS(' ', c.primer_nombre, c.primer_apellido) AS nombre, SUM(v.total) AS gasto, COUNT(*) AS compras,
             (SELECT COUNT(DISTINCT i.noche_operacion) FROM ingresos i WHERE i.id_cliente = c.id_cliente AND i.tipo = 'entrada' AND i.noche_operacion BETWEEN ? AND ?) AS visitas
      FROM ventas v INNER JOIN clientes c ON c.id_cliente = v.id_cliente
      WHERE v.estado = 'pagada' AND ${NOCHE_VENTA} BETWEEN ? AND ?
        AND ${vip ? '' : 'NOT '}EXISTS (SELECT 1 FROM clientes_vip cv WHERE cv.id_cliente = c.id_cliente AND cv.estado = 'activo')
      GROUP BY c.id_cliente, nombre ORDER BY gasto ${ordenSql(filtros)}, c.id_cliente LIMIT 10`;
    const mapa = (f) => ({ idCliente: f.id_cliente, nombre: f.nombre, gastoTotal: Number(f.gasto), compras: Number(f.compras), visitas: Number(f.visitas) });
    const p = [r.desde, r.hasta, r.desde, r.hasta];
    const vip = (await db.ejecutar(sql(true), p)).map(mapa);
    const generales = (await db.ejecutar(sql(false), p)).map(mapa);
    return { ...r, orden: filtros.orden ?? 'desc', vip, generales, sinDatos: vip.length + generales.length === 0 };
  }
}

module.exports = new ClienteService();
