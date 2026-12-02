/**
 * services/usuario.service.js
 * ---------------------------------------------------------------------
 * Reglas de negocio de usuarios (spec 002):
 *  HU-10 registrar          (FR-001, RN-05, RNF-SEG-02)
 *  HU-11 consultar          (FR-002)
 *  HU-12 actualizar         (FR-003, RN-05)
 *  HU-13 cambiar estado     (FR-004, FR-005) individual y masivo
 *  HU-14 reporte            (FR-006)
 * El historial del usuario (HistorialUsuario) es la bitacora transversal
 * con entidad = 'usuario' (plan 002, decision D2).
 *
 * Inicio de sesion (spec 003, HU-15, FR-001..FR-004, RN-06)
 */

const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { Usuario, UsuarioAutenticado } = require('../models/Usuario');
const bitacora = require('./bitacora.service');
const formato = require('../utils/formato');
const AppError = require('../utils/AppError');
const MENSAJES = require('../utils/mensajes');
const { ColectorErrores } = require('../utils/validadores');
const { FiltroSQL, listarPaginado, patronLike } = require('../utils/consulta');
const { ESTADO, ESTADOS, REGLAS_USUARIO, ROLES_SISTEMA, BITACORA, REGLAS_ACCESO } = require('../utils/constants');
const config = require('../config/env');
const fechas = require('../utils/fechas');
const { firmarToken } = require('../middleware/autenticacion');
const accesoService = require('./acceso.service');

const COLUMNAS = `u.id_usuario, u.id_rol, r.nombre_rol, u.nombre_usuario, u.primer_nombre, u.segundo_nombre,
  u.primer_apellido, u.segundo_apellido, u.email, u.telefono, u.estado, u.fecha_creacion, u.fecha_actualizacion`;
const DESDE = 'usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol';
function horaCorta(fecha) {
  return fechas.aFechaHoraMySQL(fecha).slice(11, 16);
}

class UsuarioService {
  #camposCreacion = [
    'nombreUsuario',
    'primerNombre',
    'segundoNombre',
    'primerApellido',
    'segundoApellido',
    'correo',
    'contrasena',
    'telefono',
    'idRol',
    'estado'
  ];

  #camposEdicion = ['primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'correo', 'contrasena', 'telefono', 'idRol'];

  #ordenes = {
    nombreUsuario: 'u.nombre_usuario ASC',
    '-nombreUsuario': 'u.nombre_usuario DESC',
    fechaCreacion: 'u.fecha_creacion ASC, u.id_usuario ASC',
    '-fechaCreacion': 'u.fecha_creacion DESC, u.id_usuario DESC',
    estado: 'u.estado ASC, u.nombre_usuario ASC',
    '-estado': 'u.estado DESC, u.nombre_usuario ASC'
  };

  // ---------------------------------------------------------------- privados
  #normalizar(datosCrudos, campos) {
    const filtrados = formato.soloCamposPermitidos(datosCrudos, campos);
    const limpios = {};
    for (const [campo, valor] of Object.entries(filtrados)) {
      // La contrasena no se recorta: los espacios son parte de ella.
      limpios[campo] = typeof valor === 'string' && campo !== 'contrasena' ? formato.limpiarTexto(valor) : valor;
    }
    if (typeof limpios.correo === 'string') limpios.correo = limpios.correo.toLowerCase();
    return limpios;
  }

  #validarCampos(errores, datos, { creando }) {
    const R = REGLAS_USUARIO;
    const exigir = (campo) => creando || Object.hasOwn(datos, campo);

    if (creando) {
      errores.exigirTexto('nombreUsuario', datos.nombreUsuario, {
        minimo: R.NOMBRE_USUARIO_MINIMO,
        maximo: R.NOMBRE_USUARIO_MAXIMO,
        patron: R.PATRON_NOMBRE_USUARIO,
        ejemplo: 'letras, numeros, punto y guion bajo'
      });
    }
    if (exigir('primerNombre')) errores.exigirTexto('primerNombre', datos.primerNombre, { minimo: 2, maximo: R.NOMBRE_MAXIMO });
    if (exigir('segundoNombre')) errores.exigirTexto('segundoNombre', datos.segundoNombre, { requerido: false, maximo: R.NOMBRE_MAXIMO });
    if (exigir('primerApellido')) errores.exigirTexto('primerApellido', datos.primerApellido, { minimo: 2, maximo: R.NOMBRE_MAXIMO });
    if (exigir('segundoApellido')) {
      errores.exigirTexto('segundoApellido', datos.segundoApellido, { requerido: false, maximo: R.NOMBRE_MAXIMO });
    }
    if (exigir('correo')) errores.exigirEmail('correo', datos.correo, { maximo: R.EMAIL_MAXIMO });
    if (exigir('contrasena')) errores.exigirContrasena('contrasena', datos.contrasena);
    if (exigir('telefono')) {
      errores.exigirTexto('telefono', datos.telefono, { requerido: false, maximo: 20, patron: R.TELEFONO_PATRON, ejemplo: '3001234567' });
    }
    if (exigir('idRol')) errores.exigirId('idRol', datos.idRol);
    if (creando) errores.exigirValorDeLista('estado', datos.estado, ESTADOS, { requerido: false });
  }

  /** FR-001: el rol debe existir y estar activo. */
  async #verificarRolActivo(idRol) {
    const fila = await db.obtenerUno('SELECT id_rol, nombre_rol, estado FROM roles WHERE id_rol = ?', [idRol]);
    if (fila === null) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idRol', mensaje: MENSAJES.USUARIO.ROL_NO_EXISTE(idRol) }]);
    }
    if (fila.estado !== ESTADO.ACTIVO) {
      throw AppError.validacion(MENSAJES.VALIDACION.DATOS_INVALIDOS, [{ campo: 'idRol', mensaje: MENSAJES.USUARIO.ROL_INACTIVO(idRol) }]);
    }
    return fila;
  }

  /** RN-05: nombre de usuario y correo unicos (HU-10 esc. 2 indica el campo). */
  async #verificarUnicos({ nombreUsuario = null, correo = null }, idExcluido = 0) {
    if (nombreUsuario !== null) {
      const fila = await db.obtenerUno('SELECT id_usuario FROM usuarios WHERE nombre_usuario = ? AND id_usuario <> ?', [
        nombreUsuario,
        idExcluido
      ]);
      if (fila !== null) throw AppError.conflicto(MENSAJES.USUARIO.NOMBRE_USUARIO_DUPLICADO);
    }
    if (correo !== null) {
      const fila = await db.obtenerUno('SELECT id_usuario FROM usuarios WHERE email = ? AND id_usuario <> ?', [correo, idExcluido]);
      if (fila !== null) throw AppError.conflicto(MENSAJES.USUARIO.CORREO_DUPLICADO);
    }
  }

  async #obtenerParaEditar(conexion, id) {
    const [filas] = await conexion.execute(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE u.id_usuario = ? FOR UPDATE`, [id]);
    if (filas.length === 0) {
      throw AppError.noEncontrado(MENSAJES.USUARIO.NO_EXISTE(id));
    }
    return Usuario.desdeFila(filas[0]);
  }

  /**
   * FR-005 / RN-05: el unico Administrador activo no se inactiva ni pierde el rol.
   * Se bloquean las filas de los administradores activos para que dos cambios
   * simultaneos no dejen el sistema sin Administrador.
   */
  async #verificarNoEsUnicoAdministrador(conexion, usuario) {
    if (usuario.nombreRol !== ROLES_SISTEMA.ADMINISTRADOR || !usuario.estaActivo()) return;
    const [filas] = await conexion.execute(
      `SELECT u.id_usuario FROM usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE r.nombre_rol = ? AND u.estado = ? AND u.id_usuario <> ? FOR UPDATE`,
      [ROLES_SISTEMA.ADMINISTRADOR, ESTADO.ACTIVO, usuario.id]
    );
    if (filas.length === 0) {
      throw AppError.reglaNegocio(MENSAJES.USUARIO.UNICO_ADMINISTRADOR);
    }
  }

  async #aplicarEstado(conexion, id, estadoNuevo, autor) {
    const usuario = await this.#obtenerParaEditar(conexion, id);
    const estadoAnterior = usuario.estado;
    if (estadoAnterior === estadoNuevo) {
      throw AppError.reglaNegocio(MENSAJES.USUARIO.MISMO_ESTADO(estadoNuevo));
    }
    if (estadoNuevo === ESTADO.INACTIVO) {
      await this.#verificarNoEsUnicoAdministrador(conexion, usuario);
    }
    usuario.cambiarEstado(estadoNuevo);
    usuario.marcarActualizado();
    const fila = usuario.aFilaBaseDatos();
    await conexion.execute('UPDATE usuarios SET estado = ?, fecha_actualizacion = ? WHERE id_usuario = ?', [
      fila.estado,
      fila.fecha_actualizacion,
      id
    ]);
    await bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_USUARIOS,
      accion: BITACORA.CAMBIAR_ESTADO,
      entidad: BITACORA.ENTIDAD_USUARIO,
      idEntidad: id,
      valorAnterior: { estado: estadoAnterior },
      valorNuevo: { estado: estadoNuevo }
    });
  }

  #validarEstado(datosCrudos) {
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('estado', datosCrudos?.estado, ESTADOS);
    errores.lanzarSiHay();
    return datosCrudos.estado;
  }

  // ---------------------------------------------------------------- publicos
  /** HU-10 · FR-001 */
  async crear(datosCrudos, autor) {
    const usuario = await this.prepararCreacion(datosCrudos);
    await db.conTransaccion((conexion) => this.insertar(conexion, usuario, autor));
    return this.obtenerPorId(usuario.id);
  }

  /**
   * Valida (422/409) y deja listo el usuario con su hash, sin guardarlo.
   * La usa tambien la spec 011 para crear el usuario de un empleado en la
   * misma transaccion que el empleado.
   */
  async prepararCreacion(datosCrudos, { campoRaiz = '' } = {}) {
    const datos = this.#normalizar(datosCrudos, this.#camposCreacion);
    const errores = new ColectorErrores();
    this.#validarCampos(errores, datos, { creando: true });
    if (campoRaiz && !errores.esValido) {
      throw AppError.validacion(
        'No se pudo crear el usuario porque hay datos invalidos.',
        errores.errores.map((d) => ({ campo: `${campoRaiz}.${d.campo}`, mensaje: d.mensaje }))
      );
    }
    errores.lanzarSiHay('No se pudo registrar el usuario porque hay datos invalidos.');

    const rol = await this.#verificarRolActivo(Number(datos.idRol));
    await this.#verificarUnicos({ nombreUsuario: datos.nombreUsuario, correo: datos.correo });

    const usuario = Usuario.desdeJSON(datos);
    usuario.nombreRol = rol.nombre_rol;
    usuario.contrasenaHash = await bcrypt.hash(datos.contrasena, REGLAS_USUARIO.COSTO_BCRYPT);
    return usuario;
  }

  /** Inserta un usuario preparado dentro de la transaccion del llamador. */
  async insertar(conexion, usuario, autor) {
    await this.insertarFila(conexion, usuario);
    await bitacora.registrar(conexion, {
      idUsuario: autor.id,
      modulo: BITACORA.MODULO_USUARIOS,
      accion: BITACORA.CREAR,
      entidad: BITACORA.ENTIDAD_USUARIO,
      idEntidad: usuario.id,
      valorNuevo: usuario.aInstantanea()
    });
    return usuario;
  }

  /**
   * Solo el INSERT del objeto Usuario (sin bitacora). Lo usa tambien el
   * registro en linea de clientes (007 HU-47), que deja su propia bitacora.
   */
  async insertarFila(conexion, usuario) {
    const f = usuario.aFilaBaseDatos();
    const [resultado] = await conexion.execute(
      `INSERT INTO usuarios (id_rol, nombre_usuario, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                             email, contrasena_hash, telefono, estado, fecha_creacion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        f.id_rol,
        f.nombre_usuario,
        f.primer_nombre,
        f.segundo_nombre,
        f.primer_apellido,
        f.segundo_apellido,
        f.email,
        f.contrasena_hash,
        f.telefono,
        f.estado,
        f.fecha_creacion
      ]
    );
    usuario.id = resultado.insertId;
    return usuario;
  }

  /** Lectura bloqueada (FOR UPDATE) para que otro service modifique el usuario en su transaccion. */
  async obtenerParaEditar(conexion, id) {
    return this.#obtenerParaEditar(conexion, id);
  }

  /** Guarda correo y telefono del objeto (el cliente con cuenta los comparte con su usuario). */
  async guardarContacto(conexion, usuario) {
    const f = usuario.aFilaBaseDatos();
    await conexion.execute('UPDATE usuarios SET email = ?, telefono = ?, fecha_actualizacion = ? WHERE id_usuario = ?', [
      f.email,
      f.telefono,
      f.fecha_actualizacion,
      usuario.id
    ]);
  }

  /** Guarda el estado del objeto (inactivar un empleado inactiva su usuario, 011). */
  async guardarEstado(conexion, usuario) {
    const f = usuario.aFilaBaseDatos();
    await conexion.execute('UPDATE usuarios SET estado = ?, fecha_actualizacion = ? WHERE id_usuario = ?', [f.estado, f.fecha_actualizacion, usuario.id]);
  }

  /**
   * RN-06: guarda intentos fallidos y bloqueo. Sin conexion usa el pool:
   * el intento debe quedar guardado aunque la peticion termine en error.
   */
  async guardarIntentos(usuario, conexion = null) {
    const f = usuario.aFilaBaseDatos();
    const sql = 'UPDATE usuarios SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id_usuario = ?';
    const parametros = [f.intentos_fallidos, f.bloqueado_hasta, usuario.id];
    if (conexion) await conexion.execute(sql, parametros);
    else await db.ejecutar(sql, parametros);
  }

  /** HU-17: contrasena nueva, sin intentos ni bloqueo. */
  async guardarContrasena(conexion, usuario) {
    const f = usuario.aFilaBaseDatos();
    await conexion.execute(
      'UPDATE usuarios SET contrasena_hash = ?, intentos_fallidos = ?, bloqueado_hasta = ?, fecha_actualizacion = ? WHERE id_usuario = ?',
      [f.contrasena_hash, f.intentos_fallidos, f.bloqueado_hasta, f.fecha_actualizacion, usuario.id]
    );
  }

  /** HU-11 · FR-002: ?q (nombre de usuario, correo o id), ?rol, ?estado, ?sort, ?page, ?limit */
  async listar(filtros = {}) {
    const sort = filtros.sort ?? 'nombreUsuario';
    const errores = new ColectorErrores();
    errores.exigirValorDeLista('sort', sort, REGLAS_USUARIO.ORDENES);
    errores.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    errores.exigirId('rol', filtros.rol, { requerido: false });
    errores.lanzarSiHay();

    const texto = formato.limpiarTexto(filtros.q);
    const filtro = new FiltroSQL();
    if (texto !== null) {
      const patron = patronLike(texto);
      filtro.agregar(
        "(u.nombre_usuario LIKE ? OR u.email LIKE ? OR CONCAT_WS(' ', u.primer_nombre, u.primer_apellido) LIKE ? OR u.id_usuario = ?)",
        patron,
        patron,
        patron,
        formato.aEnteroONulo(texto) ?? 0
      );
    }
    filtro.siHay(filtros.rol, 'u.id_rol = ?', Number(filtros.rol));
    filtro.siHay(filtros.estado, 'u.estado = ?');

    const pagina = await listarPaginado({ select: COLUMNAS, desde: DESDE, filtro, orden: this.#ordenes[sort], query: filtros });
    return { ...pagina, datos: pagina.filas.map((fila) => Usuario.desdeFila(fila)), busqueda: texto };
  }

  /** HU-11 · FR-002: detalle sin la contrasena. */
  async obtenerPorId(id) {
    const fila = await db.obtenerUno(`SELECT ${COLUMNAS} FROM ${DESDE} WHERE u.id_usuario = ?`, [id]);
    if (fila === null) {
      throw AppError.noEncontrado(MENSAJES.USUARIO.NO_EXISTE(id));
    }
    return Usuario.desdeFila(fila);
  }

  /** HU-12 · FR-003: actualizacion parcial; el nombre de usuario no se modifica (esc. 2). */
  async actualizar(id, datosCrudos, autor) {
    if (datosCrudos && Object.hasOwn(datosCrudos, 'nombreUsuario')) {
      throw AppError.validacion(MENSAJES.USUARIO.NOMBRE_USUARIO_NO_MODIFICABLE, [
        { campo: 'nombreUsuario', mensaje: MENSAJES.USUARIO.NOMBRE_USUARIO_NO_MODIFICABLE }
      ]);
    }
    const datos = this.#normalizar(datosCrudos, this.#camposEdicion);
    if (formato.estaVacio(datos)) {
      throw AppError.validacion(MENSAJES.VALIDACION.SIN_CAMPOS(this.#camposEdicion));
    }
    const errores = new ColectorErrores();
    this.#validarCampos(errores, datos, { creando: false });
    errores.lanzarSiHay('No se pudo actualizar el usuario porque hay datos invalidos.');

    let rolNuevo = null;
    if (Object.hasOwn(datos, 'idRol')) rolNuevo = await this.#verificarRolActivo(Number(datos.idRol));
    if (Object.hasOwn(datos, 'correo')) await this.#verificarUnicos({ correo: datos.correo }, id);
    const hash = Object.hasOwn(datos, 'contrasena') ? await bcrypt.hash(datos.contrasena, REGLAS_USUARIO.COSTO_BCRYPT) : null;

    await db.conTransaccion(async (conexion) => {
      const usuario = await this.#obtenerParaEditar(conexion, id);
      const anterior = usuario.aInstantanea();

      if (rolNuevo !== null && rolNuevo.id_rol !== usuario.idRol) {
        await this.#verificarNoEsUnicoAdministrador(conexion, usuario);
        usuario.idRol = rolNuevo.id_rol;
        usuario.nombreRol = rolNuevo.nombre_rol;
      }
      for (const campo of ['primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'correo', 'telefono']) {
        if (Object.hasOwn(datos, campo)) usuario[campo] = datos[campo];
      }
      if (hash !== null) usuario.contrasenaHash = hash;
      usuario.marcarActualizado();

      const f = usuario.aFilaBaseDatos();
      await conexion.execute(
        `UPDATE usuarios SET id_rol = ?, primer_nombre = ?, segundo_nombre = ?, primer_apellido = ?, segundo_apellido = ?,
                email = ?, telefono = ?, fecha_actualizacion = ? ${hash !== null ? ', contrasena_hash = ?' : ''}
         WHERE id_usuario = ?`,
        [
          f.id_rol,
          f.primer_nombre,
          f.segundo_nombre,
          f.primer_apellido,
          f.segundo_apellido,
          f.email,
          f.telefono,
          f.fecha_actualizacion,
          ...(hash !== null ? [hash] : []),
          id
        ]
      );

      await bitacora.registrar(conexion, {
        idUsuario: autor.id,
        modulo: BITACORA.MODULO_USUARIOS,
        accion: BITACORA.ACTUALIZAR,
        entidad: BITACORA.ENTIDAD_USUARIO,
        idEntidad: id,
        valorAnterior: anterior,
        valorNuevo: { ...usuario.aInstantanea(), contrasenaCambiada: hash !== null }
      });
    });

    return this.obtenerPorId(id);
  }

  /** HU-13 · FR-004, FR-005: un usuario. */
  async cambiarEstado(id, datosCrudos, autor) {
    const estado = this.#validarEstado(datosCrudos);
    await db.conTransaccion((conexion) => this.#aplicarEstado(conexion, id, estado, autor));
    return this.obtenerPorId(id);
  }

  /**
   * HU-13 esc. 2 · FR-004: varios usuarios en una operacion. Cada usuario se
   * procesa en su propia transaccion y se informa el resultado de cada uno.
   * Caso limite: el propio Administrador se excluye y se informa.
   */
  async cambiarEstadoMasivo(datosCrudos, autor) {
    const errores = new ColectorErrores();
    errores.exigirListaIds('ids', datosCrudos?.ids, { minimo: 1 });
    errores.exigirValorDeLista('estado', datosCrudos?.estado, ESTADOS);
    errores.lanzarSiHay();
    const estado = datosCrudos.estado;

    const resultados = [];
    for (const id of datosCrudos.ids.map(Number)) {
      if (id === autor.id) {
        resultados.push({ id, ok: false, mensaje: MENSAJES.USUARIO.PROPIO_ESTADO });
        continue;
      }
      try {
        await db.conTransaccion((conexion) => this.#aplicarEstado(conexion, id, estado, autor));
        resultados.push({ id, ok: true, mensaje: MENSAJES.USUARIO.ESTADO_ACTUALIZADO(estado) });
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        resultados.push({ id, ok: false, mensaje: error.message });
      }
    }
    return { estado, total: resultados.length, exitosos: resultados.filter((r) => r.ok).length, resultados };
  }

  /** HU-14 · FR-006: ?desde&hasta (fecha de creacion), ?rol, ?estado, totales por rol. */
  async reporte(filtros = {}) {
    const errores = new ColectorErrores();
    errores.exigirRangoFechas(filtros.desde, filtros.hasta);
    errores.exigirId('rol', filtros.rol, { requerido: false });
    errores.exigirValorDeLista('estado', filtros.estado, ESTADOS, { requerido: false });
    errores.exigirFormatoJSON(filtros.formato);
    errores.lanzarSiHay();

    const filtro = new FiltroSQL();
    filtro.siHay(filtros.desde, 'DATE(u.fecha_creacion) >= ?');
    filtro.siHay(filtros.hasta, 'DATE(u.fecha_creacion) <= ?');
    filtro.siHay(filtros.rol, 'u.id_rol = ?', Number(filtros.rol));
    filtro.siHay(filtros.estado, 'u.estado = ?');

    const filas = await db.ejecutar(`SELECT ${COLUMNAS} FROM ${DESDE} ${filtro.where} ORDER BY r.nombre_rol, u.nombre_usuario`, filtro.parametros);
    const usuarios = filas.map((fila) => Usuario.desdeFila(fila));

    const porRol = new Map();
    for (const u of usuarios) {
      const clave = u.idRol;
      if (!porRol.has(clave)) porRol.set(clave, { idRol: u.idRol, rol: u.nombreRol, total: 0, activos: 0, inactivos: 0 });
      const grupo = porRol.get(clave);
      grupo.total += 1;
      if (u.estaActivo()) grupo.activos += 1;
      else grupo.inactivos += 1;
    }

    return {
      filtros: { desde: filtros.desde ?? null, hasta: filtros.hasta ?? null, rol: filtros.rol ? Number(filtros.rol) : null, estado: filtros.estado ?? null },
      total: usuarios.length,
      totalesPorRol: [...porRol.values()],
      usuarios: usuarios.map((u) => ({
        id: u.id,
        nombreUsuario: u.nombreUsuario,
        correo: u.correo,
        rol: u.nombreRol,
        fechaCreacion: u.fechaCreacion,
        estado: u.estado
      }))
    };
  }

  // ================================================================ Inicio de sesion (spec 003, HU-15, FR-001..FR-004, RN-06)

  async buscarCuenta(usuarioOCorreo) {
    return db.obtenerUno(
      `SELECT u.id_usuario, u.nombre_usuario, u.email, u.primer_nombre, u.primer_apellido, u.contrasena_hash, u.estado,
              u.intentos_fallidos, u.bloqueado_hasta, r.id_rol, r.nombre_rol, r.estado AS estado_rol
       FROM usuarios u INNER JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.email = ? OR u.nombre_usuario = ?
       LIMIT 1`,
      [usuarioOCorreo, usuarioOCorreo]
    );
  }

  /** RN-06: suma un intento fallido y bloquea 15 minutos al llegar a 3. */
  async #sumarIntentoFallido(cuenta) {
    const usuario = Usuario.desdeFila(cuenta);
    usuario.registrarIntentoFallido(REGLAS_ACCESO.INTENTOS_MAXIMOS, REGLAS_ACCESO.MINUTOS_BLOQUEO);
    await this.guardarIntentos(usuario);
  }

  async #permisosDelRol(idRol) {
    const filas = await db.ejecutar(
      `SELECT p.nombre_permiso FROM rol_permiso rp INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
       WHERE rp.roles_id_rol = ? AND p.estado = ? ORDER BY p.nombre_permiso`,
      [idRol, ESTADO.ACTIVO]
    );
    return filas.map((f) => f.nombre_permiso);
  }

  // ---------------------------------------------------------------- publicos
  /** HU-15 · FR-001..FR-003, RN-06 */
  async iniciarSesion(datosCrudos, contexto) {
    const usuarioIngresado = formato.limpiarTexto(datosCrudos?.usuario);
    const contrasena = datosCrudos?.contrasena;
    const errores = new ColectorErrores();
    errores.exigirTexto('usuario', usuarioIngresado, { maximo: 120 });
    errores.exigirTexto('contrasena', contrasena, { maximo: REGLAS_USUARIO.CONTRASENA_MAXIMO });
    errores.lanzarSiHay();

    const registrar = (cuenta, exitoso) =>
      accesoService.registrar({
        idUsuario: cuenta?.id_usuario ?? null,
        usuarioIngresado,
        tipoAccion: REGLAS_ACCESO.TIPO.LOGIN,
        exitoso,
        contexto
      });

    const cuenta = await this.buscarCuenta(usuarioIngresado.toLowerCase());
    if (cuenta === null) {
      await registrar(null, false);
      throw AppError.noAutenticado(MENSAJES.AUTH.CREDENCIALES_INVALIDAS);
    }

    // RN-06: cuenta bloqueada (aunque la contrasena sea correcta).
    if (cuenta.bloqueado_hasta !== null && new Date(cuenta.bloqueado_hasta) > new Date()) {
      await registrar(cuenta, false);
      throw AppError.reglaNegocio(MENSAJES.AUTH.CUENTA_BLOQUEADA(REGLAS_ACCESO.MINUTOS_BLOQUEO, horaCorta(new Date(cuenta.bloqueado_hasta))));
    }

    const coincide = await bcrypt.compare(contrasena, cuenta.contrasena_hash);
    if (!coincide) {
      await this.#sumarIntentoFallido(cuenta);
      await registrar(cuenta, false);
      throw AppError.noAutenticado(MENSAJES.AUTH.CREDENCIALES_INVALIDAS);
    }

    // FR-001: la cuenta y su rol deben estar activos (SC-001).
    if (cuenta.estado !== ESTADO.ACTIVO || cuenta.estado_rol !== ESTADO.ACTIVO) {
      await registrar(cuenta, false);
      throw AppError.prohibido(MENSAJES.AUTH.CUENTA_INACTIVA);
    }

    const usuarioCuenta = Usuario.desdeFila(cuenta);
    usuarioCuenta.reiniciarIntentos();
    await this.guardarIntentos(usuarioCuenta);
    await registrar(cuenta, true);

    const usuario = new UsuarioAutenticado(
      cuenta.id_usuario,
      cuenta.email,
      `${cuenta.primer_nombre} ${cuenta.primer_apellido}`,
      cuenta.id_rol,
      cuenta.nombre_rol,
      await this.#permisosDelRol(cuenta.id_rol)
    );

    return {
      token: firmarToken(cuenta.id_usuario),
      tipo: 'Bearer',
      expiraEn: config.jwt.expiraEn,
      pantallaInicial: REGLAS_ACCESO.PANTALLA_POR_ROL[cuenta.nombre_rol] ?? REGLAS_ACCESO.PANTALLA_DEFECTO,
      usuario: { ...usuario.toJSON(), nombreUsuario: cuenta.nombre_usuario }
    };
  }
}

module.exports = new UsuarioService();
