/**
 * utils/constants.js
 * ---------------------------------------------------------------------
 * Valores fijos de la aplicacion. Se congelan con Object.freeze para que
 * nadie los modifique por accidente en tiempo de ejecucion.
 */

const HTTP = Object.freeze({
  OK: 200,
  CREADO: 201,
  SIN_CONTENIDO: 204,
  SOLICITUD_INCORRECTA: 400, // peticion mal formada (JSON invalido, id no numerico)
  NO_AUTENTICADO: 401, // sin token o token invalido
  PROHIBIDO: 403, // autenticado pero sin permiso
  NO_ENCONTRADO: 404,
  CONFLICTO: 409, // duplicado o regla de negocio
  ENTIDAD_NO_PROCESABLE: 422, // validacion de campos
  ERROR_SERVIDOR: 500,
  // C5 / spec 021: fallos de una API externa (Telegram Bot API)
  PUERTA_ENLACE_INVALIDA: 502, // la API externa respondio con error o una respuesta invalida
  SERVICIO_NO_DISPONIBLE: 503, // la API externa no esta configurada o no se puede alcanzar
  TIEMPO_AGOTADO_PUERTA: 504 // la API externa no respondio a tiempo
});

const CODIGO_ERROR = Object.freeze({
  SOLICITUD_INCORRECTA: 'SOLICITUD_INCORRECTA',
  VALIDACION: 'VALIDACION',
  NO_AUTENTICADO: 'NO_AUTENTICADO',
  ACCESO_DENEGADO: 'ACCESO_DENEGADO',
  NO_ENCONTRADO: 'NO_ENCONTRADO',
  DUPLICADO: 'DUPLICADO',
  REGLA_NEGOCIO: 'REGLA_NEGOCIO',
  LLAVE_FORANEA: 'LLAVE_FORANEA',
  BASE_DATOS: 'BASE_DATOS',
  RUTA_NO_ENCONTRADA: 'RUTA_NO_ENCONTRADA',
  API_EXTERNA_ERROR: 'API_EXTERNA_ERROR',
  API_EXTERNA_NO_DISPONIBLE: 'API_EXTERNA_NO_DISPONIBLE',
  API_EXTERNA_TIEMPO_AGOTADO: 'API_EXTERNA_TIEMPO_AGOTADO',
  INTERNO: 'INTERNO'
});

/** Estado comun de las entidades con ENUM('activo','inactivo'). */
const ESTADO = Object.freeze({
  ACTIVO: 'activo',
  INACTIVO: 'inactivo'
});

const ESTADOS = Object.freeze([ESTADO.ACTIVO, ESTADO.INACTIVO]);

const LIMITES = Object.freeze({
  PAGINA_DEFECTO: 1,
  LIMITE_DEFECTO: 10,
  LIMITE_MAXIMO: 100
});

/** RN-01: roles base con los que arranca el sistema. */
const ROLES_SISTEMA = Object.freeze({
  ADMINISTRADOR: 'Administrador',
  EMPLEADO: 'Empleado',
  CLIENTE: 'Cliente'
});

/** Permisos que exigen los endpoints de la spec 001. */
const PERMISOS = Object.freeze({
  ROLES_CREAR: 'roles.crear',
  ROLES_VER: 'roles.ver',
  ROLES_EDITAR: 'roles.editar',
  ROLES_CAMBIAR_ESTADO: 'roles.cambiar_estado',
  ROLES_ASIGNAR_PERMISOS: 'roles.asignar_permisos',
  PERMISOS_CREAR: 'permisos.crear',
  PERMISOS_VER: 'permisos.ver',
  PERMISOS_EDITAR: 'permisos.editar',
  PERMISOS_CAMBIAR_ESTADO: 'permisos.cambiar_estado',
  // 002-gestion-usuarios
  USUARIOS_CREAR: 'usuarios.crear',
  USUARIOS_VER: 'usuarios.ver',
  USUARIOS_EDITAR: 'usuarios.editar',
  USUARIOS_CAMBIAR_ESTADO: 'usuarios.cambiar_estado',
  USUARIOS_REPORTE: 'usuarios.reporte',
  // 003-gestion-acceso
  ACCESOS_VER: 'accesos.ver',
  // 004-proveedores
  PROVEEDORES_CREAR: 'proveedores.crear',
  PROVEEDORES_VER: 'proveedores.ver',
  PROVEEDORES_EDITAR: 'proveedores.editar',
  PROVEEDORES_CAMBIAR_ESTADO: 'proveedores.cambiar_estado',
  PROVEEDORES_REPORTE: 'proveedores.reporte',
  // 005-productos-existencias
  PRODUCTOS_CREAR: 'productos.crear',
  PRODUCTOS_VER: 'productos.ver',
  PRODUCTOS_EDITAR: 'productos.editar',
  PRODUCTOS_EXISTENCIAS: 'productos.existencias',
  PRODUCTOS_LIMITES: 'productos.limites',
  PRODUCTOS_CAMBIAR_ESTADO: 'productos.cambiar_estado',
  PRODUCTOS_REPORTE: 'productos.reporte',
  ALERTAS_STOCK_CONFIGURAR: 'alertas_stock.configurar',
  // 006-compras
  COMPRAS_CREAR: 'compras.crear',
  COMPRAS_VER: 'compras.ver',
  COMPRAS_EDITAR: 'compras.editar',
  COMPRAS_CAMBIAR_ESTADO: 'compras.cambiar_estado',
  COMPRAS_REPORTE: 'compras.reporte',
  // 007-clientes
  CATEGORIAS_CLIENTES_CREAR: 'categorias_clientes.crear',
  CATEGORIAS_CLIENTES_VER: 'categorias_clientes.ver',
  CATEGORIAS_CLIENTES_EDITAR: 'categorias_clientes.editar',
  CATEGORIAS_CLIENTES_CAMBIAR_ESTADO: 'categorias_clientes.cambiar_estado',
  CLIENTES_CREAR: 'clientes.crear',
  CLIENTES_VER: 'clientes.ver',
  CLIENTES_EDITAR: 'clientes.editar',
  CLIENTES_CAMBIAR_ESTADO: 'clientes.cambiar_estado',
  CLIENTES_REPORTE: 'clientes.reporte',
  CLIENTES_PERFIL: 'clientes.perfil',
  // 008-clientes-vip
  CLIENTES_VIP_CREAR: 'clientes_vip.crear',
  CLIENTES_VIP_VER: 'clientes_vip.ver',
  CLIENTES_VIP_EDITAR: 'clientes_vip.editar',
  CLIENTES_VIP_CAMBIAR_ESTADO: 'clientes_vip.cambiar_estado',
  CLIENTES_VIP_REPORTE: 'clientes_vip.reporte',
  NIVELES_VIP_GESTIONAR: 'niveles_vip.gestionar',
  // 009-control-entradas
  INGRESOS_REGISTRAR: 'ingresos.registrar',
  INGRESOS_VER: 'ingresos.ver',
  INGRESOS_REPORTE: 'ingresos.reporte',
  QR_GESTIONAR: 'qr.gestionar',
  AFORO_CONFIGURAR: 'aforo.configurar',
  // 010-servicios
  SERVICIOS_CREAR: 'servicios.crear',
  SERVICIOS_VER: 'servicios.ver',
  SERVICIOS_EDITAR: 'servicios.editar',
  SERVICIOS_CAMBIAR_ESTADO: 'servicios.cambiar_estado',
  SERVICIOS_REPORTE: 'servicios.reporte',
  // 011-empleados
  CATEGORIAS_EMPLEADOS_CREAR: 'categorias_empleados.crear',
  CATEGORIAS_EMPLEADOS_VER: 'categorias_empleados.ver',
  CATEGORIAS_EMPLEADOS_EDITAR: 'categorias_empleados.editar',
  CATEGORIAS_EMPLEADOS_CAMBIAR_ESTADO: 'categorias_empleados.cambiar_estado',
  EMPLEADOS_CREAR: 'empleados.crear',
  EMPLEADOS_VER: 'empleados.ver',
  EMPLEADOS_EDITAR: 'empleados.editar',
  EMPLEADOS_CAMBIAR_ESTADO: 'empleados.cambiar_estado',
  EMPLEADOS_REPORTE: 'empleados.reporte',
  // 012-agenda-empleados
  AGENDA_EMPLEADOS_VER: 'agenda_empleados.ver',
  AGENDA_EMPLEADOS_PROGRAMAR: 'agenda_empleados.programar',
  AGENDA_EMPLEADOS_TODAS: 'agenda_empleados.todas',
  AGENDA_EMPLEADOS_REPORTE: 'agenda_empleados.reporte',
  // 013-reservas
  ESPACIOS_GESTIONAR: 'espacios.gestionar',
  ESPACIOS_VER: 'espacios.ver',
  RESERVAS_CREAR: 'reservas.crear',
  RESERVAS_VER: 'reservas.ver',
  RESERVAS_EDITAR: 'reservas.editar',
  RESERVAS_CAMBIAR_ESTADO: 'reservas.cambiar_estado',
  RESERVAS_ELIMINAR: 'reservas.eliminar',
  RESERVAS_REPORTE: 'reservas.reporte',
  RESERVAS_PROPIAS: 'reservas.propias',
  // 014-eventos
  EVENTOS_CREAR: 'eventos.crear',
  EVENTOS_VER: 'eventos.ver',
  EVENTOS_EDITAR: 'eventos.editar',
  EVENTOS_CAMBIAR_ESTADO: 'eventos.cambiar_estado',
  EVENTOS_REPORTE: 'eventos.reporte',
  FICHAS_CREAR: 'fichas_tecnicas.crear',
  FICHAS_VER: 'fichas_tecnicas.ver',
  FICHAS_EDITAR: 'fichas_tecnicas.editar',
  FICHAS_CAMBIAR_ESTADO: 'fichas_tecnicas.cambiar_estado',
  FICHAS_REPORTE: 'fichas_tecnicas.reporte',
  // 015-agenda-eventos
  AGENDA_EVENTOS_VER: 'agenda_eventos.ver',
  AGENDA_EVENTOS_PROGRAMAR: 'agenda_eventos.programar',
  AGENDA_EVENTOS_ASIGNAR: 'agenda_eventos.asignar',
  AGENDA_EVENTOS_REPORTE: 'agenda_eventos.reporte',
  AGENDA_EVENTOS_TODAS: 'agenda_eventos.todas',
  RECORDATORIOS_CONFIGURAR: 'recordatorios.configurar',
  EVENTOS_PROPIOS: 'eventos.propios',
  // 016-pedidos
  PEDIDOS_CREAR: 'pedidos.crear',
  PEDIDOS_VER: 'pedidos.ver',
  PEDIDOS_EDITAR: 'pedidos.editar',
  PEDIDOS_CAMBIAR_ESTADO: 'pedidos.cambiar_estado',
  PEDIDOS_REPORTE: 'pedidos.reporte',
  PEDIDOS_PROPIOS: 'pedidos.propios',
  // 017-ventas
  VENTAS_CREAR: 'ventas.crear',
  VENTAS_VER: 'ventas.ver',
  VENTAS_CAMBIAR_ESTADO: 'ventas.cambiar_estado',
  VENTAS_REPORTE: 'ventas.reporte',
  // 018
  NOTIFICACIONES_CAMPANAS: 'notificaciones.campanas',
  NOTIFICACIONES_EVENTOS: 'notificaciones.eventos',
  NOTIFICACIONES_PLANTILLAS: 'notificaciones.plantillas',
  NOTIFICACIONES_LISTAS: 'notificaciones.listas',
  NOTIFICACIONES_METRICAS: 'notificaciones.metricas',
  NOTIFICACIONES_CUMPLEANOS: 'notificaciones.cumpleanos',
  TELEGRAM_VINCULAR_CLIENTES: 'telegram.vincular_clientes',
  // 022
  TELEGRAM_ADMINISTRAR: 'telegram.administrar',
  // 019
  PUNTOS_REGLAS: 'programa_puntos.reglas',
  PUNTOS_RECOMPENSAS: 'programa_puntos.recompensas',
  PUNTOS_CONSULTAR: 'programa_puntos.consultar',
  PUNTOS_CANJEAR: 'programa_puntos.canjes',
  PUNTOS_REPORTE: 'programa_puntos.reporte',
  // 020
  INDICADORES_VER: 'indicadores.ver'
});

/** Spec 017 (RN-33..RN-35). Estado fisico 'pendiente' = pendiente_pago de la spec. */
const REGLAS_VENTA = Object.freeze({
  ESTADO: Object.freeze({ PENDIENTE: 'pendiente', PAGADA: 'pagada', ANULADA: 'anulada' }),
  ESTADOS: Object.freeze(['pendiente', 'pagada', 'anulada']),
  TRANSICIONES: Object.freeze({ pendiente: Object.freeze(['pagada', 'anulada']), pagada: Object.freeze(['anulada']), anulada: Object.freeze([]) }),
  METODOS_PAGO: Object.freeze(['efectivo', 'tarjeta', 'transferencia', 'mixto']),
  /** TBD-03 (decision del equipo): precios con impuestos incluidos, comprobante interno sin DIAN. */
  NOTA_IMPUESTOS: 'Precios con impuestos incluidos. Comprobante interno, no es factura electronica.',
  ORDENES: Object.freeze(['fecha', '-fecha', 'total', '-total', 'numero', '-numero'])
});

/** Spec 018 (RN-36..RN-38b): Telegram con respaldo por correo. */
const REGLAS_NOTIFICACION = Object.freeze({
  CANAL: Object.freeze({ TELEGRAM: 'telegram', CORREO: 'correo' }),
  ESTADO_ENVIO: Object.freeze({ PENDIENTE: 'pendiente', ENVIADO: 'enviado', FALLIDO: 'fallido', OMITIDO: 'omitido' }),
  TIPO_ENVIO: Object.freeze({ PROMOCION: 'promocion', EVENTO: 'evento', CUMPLEANOS: 'cumpleanos', SISTEMA: 'sistema', PRUEBA: 'prueba' }),
  TIPOS_ENVIO: Object.freeze(['promocion', 'evento', 'cumpleanos', 'sistema', 'prueba']),
  TIPOS_SUSCRIPCION: Object.freeze(['promocion', 'evento', 'cumpleanos']),
  TIPOS_PLANTILLA: Object.freeze(['promocion', 'evento', 'cumpleanos', 'general']),
  TIPOS_CAMPANA: Object.freeze(['promocion', 'evento']),
  RECURRENCIAS: Object.freeze(['ninguna', 'diaria', 'semanal', 'mensual']),
  ESTADO_CAMPANA: Object.freeze({ PROGRAMADA: 'programada', ENVIANDO: 'enviando', ENVIADA: 'enviada', PAUSADA: 'pausada', CANCELADA: 'cancelada' }),
  ESTADOS_CAMPANA: Object.freeze(['programada', 'enviando', 'enviada', 'pausada', 'cancelada']),
  TRANSICIONES_CAMPANA: Object.freeze({
    programada: Object.freeze(['pausada', 'cancelada']),
    pausada: Object.freeze(['programada', 'cancelada']),
    enviando: Object.freeze([]),
    enviada: Object.freeze([]),
    cancelada: Object.freeze([])
  }),
  EDITABLES: Object.freeze(['programada', 'pausada']),
  VARIABLES: Object.freeze(['nombre', 'fecha', 'hora', 'cupon', 'beneficio', 'evento']),
  TITULAR: Object.freeze({ USUARIO: 'usuario', CLIENTE: 'cliente' }),
  MINUTOS_CODIGO: 30,
  CALLBACK_BAJA: 'baja:',
  MAX_TEXTO: 4096,
  MAX_LEYENDA: 1024,
  MAX_REINTENTOS_429: 3
});

/** Spec 022: limites de la Telegram Bot API para el perfil y los comandos del bot. */
const REGLAS_BOT_TELEGRAM = Object.freeze({
  MAX_NOMBRE: 64,
  MAX_DESCRIPCION: 512,
  MAX_DESCRIPCION_CORTA: 120,
  MAX_COMANDOS: 100,
  PATRON_COMANDO: /^[a-z0-9_]{1,32}$/,
  MAX_DESCRIPCION_COMANDO: 256,
  MAX_TEXTO_PRUEBA: 1000,
  ESTADOS_VINCULO: Object.freeze(['activo', 'inactivo']),
  TIPOS_TITULAR: Object.freeze(['usuario', 'cliente']),
  CANALES: Object.freeze(['telegram', 'correo'])
});

/** Datos de la empresa para los comprobantes (TBD-01: nombre comercial informado por el equipo). */
const EMPRESA = Object.freeze({
  nombre: 'Ibiza Night Club',
  direccion: 'Calle 37 # 43A-24, Envigado, Antioquia',
  ciudad: 'Envigado'
});

/** Spec 016 (RN-31, RN-32). */
const REGLAS_PEDIDO = Object.freeze({
  ESTADO: Object.freeze({
    PENDIENTE: 'pendiente_confirmacion',
    PREPARACION: 'en_preparacion',
    ENTREGADO: 'entregado',
    CANCELADO: 'cancelado',
    PAGADO: 'pagado'
  }),
  ESTADOS: Object.freeze(['pendiente_confirmacion', 'en_preparacion', 'entregado', 'cancelado', 'pagado']),
  TRANSICIONES: Object.freeze({
    pendiente_confirmacion: Object.freeze(['en_preparacion', 'cancelado']),
    en_preparacion: Object.freeze(['entregado', 'cancelado']),
    entregado: Object.freeze(['pagado']),
    cancelado: Object.freeze([]),
    pagado: Object.freeze([])
  }),
  EDITABLES: Object.freeze(['pendiente_confirmacion', 'en_preparacion']),
  METODOS_PAGO: Object.freeze(['efectivo', 'tarjeta', 'transferencia']),
  ORIGEN: Object.freeze({ INTERNO: 'interno', CLIENTE: 'cliente' })
});

/** Spec 015 (RN-28..RN-30). Estado fisico 'programada' = pendiente de la spec. */
const REGLAS_AGENDA_EVENTO = Object.freeze({
  TIPOS: Object.freeze(['reunion', 'montaje', 'plazo', 'presentacion', 'otro']),
  ESTADOS: Object.freeze(['programada', 'en_progreso', 'completada', 'cancelada']),
  TRANSICIONES: Object.freeze({
    programada: Object.freeze(['en_progreso', 'cancelada']),
    en_progreso: Object.freeze(['completada', 'cancelada']),
    completada: Object.freeze([]),
    cancelada: Object.freeze([])
  }),
  EDITABLES: Object.freeze(['programada', 'en_progreso']),
  HORAS_ANTELACION_DEFECTO: 24,
  AGRUPAR: Object.freeze(['empleado', 'servicio', 'fecha', 'estado'])
});

/** Spec 014 (RN-24..RN-27). */
const REGLAS_EVENTO = Object.freeze({
  TIPOS: Object.freeze(['tematico', 'fiesta_privada']),
  ESTADO: Object.freeze({ SOLICITADO: 'solicitado', PROGRAMADO: 'programado', EN_CURSO: 'en_curso', FINALIZADO: 'finalizado', CANCELADO: 'cancelado' }),
  ESTADOS: Object.freeze(['solicitado', 'programado', 'en_curso', 'finalizado', 'cancelado']),
  TRANSICIONES: Object.freeze({
    solicitado: Object.freeze(['programado', 'cancelado']),
    programado: Object.freeze(['en_curso', 'cancelado']),
    en_curso: Object.freeze(['finalizado', 'cancelado']),
    finalizado: Object.freeze([]),
    cancelado: Object.freeze([])
  }),
  /** RN-26: lo unico que se cambia en un evento en curso. */
  CAMPOS_EN_CURSO: Object.freeze(['capacidadMaxima', 'descripcion', 'ubicacion', 'fin']),
  FORMATOS_ADJUNTO: Object.freeze(['pdf', 'pptx', 'jpg', 'png']),
  TAMANO_ADJUNTO_BYTES: 10 * 1024 * 1024,
  FICHA: Object.freeze({
    ESTADOS: Object.freeze(['pendiente', 'en_proceso', 'completado', 'cancelado']),
    EDITABLES: Object.freeze(['pendiente', 'en_proceso']),
    TRANSICIONES: Object.freeze({
      pendiente: Object.freeze(['en_proceso', 'cancelado']),
      en_proceso: Object.freeze(['pendiente', 'completado', 'cancelado']),
      completado: Object.freeze([]),
      cancelado: Object.freeze([])
    })
  })
});

/** Spec 013 (RN-21, RN-22, RN-23). */
const REGLAS_RESERVA = Object.freeze({
  TIPOS_ESPACIO: Object.freeze(['mesa', 'sala_vip']),
  /** reservas.tipo_espacio (fisico) <-> tipo de la API */
  TIPO_FISICO: Object.freeze({ mesa: 'mesa', sala_vip: 'vip' }),
  TIPO_API: Object.freeze({ mesa: 'mesa', vip: 'sala_vip' }),
  ESTADO: Object.freeze({ PENDIENTE: 'pendiente', CONFIRMADA: 'confirmada', CANCELADA: 'cancelada', CUMPLIDA: 'cumplida' }),
  ESTADOS: Object.freeze(['pendiente', 'confirmada', 'cancelada', 'cumplida']),
  ACTIVAS: Object.freeze(['pendiente', 'confirmada']),
  TRANSICIONES: Object.freeze({
    pendiente: Object.freeze(['confirmada', 'cancelada']),
    confirmada: Object.freeze(['cancelada', 'cumplida']),
    cancelada: Object.freeze([]),
    cumplida: Object.freeze([])
  }),
  ELIMINABLES: Object.freeze(['pendiente', 'cancelada']),
  HORAS_POR_DEFECTO: 4,
  HORAS_CANCELACION_CLIENTE: 2,
  ORIGEN: Object.freeze({ INTERNO: 'interno', CLIENTE: 'cliente' }),
  ORDENES: Object.freeze(['fecha', '-fecha', 'cliente', '-cliente'])
});

/** Spec 012 (RN-19, RN-20). Estados fisicos: programada = pendiente de la spec. */
const REGLAS_AGENDA = Object.freeze({
  ESTADO: Object.freeze({ PROGRAMADA: 'programada', COMPLETADA: 'completada', CANCELADA: 'cancelada' }),
  ESTADOS: Object.freeze(['programada', 'completada', 'cancelada']),
  DURACION_MAXIMA_HORAS: 24,
  VISTAS: Object.freeze(['dia', 'semana', 'mes', 'lista'])
});

/** Spec 011 (RN-18). */
const REGLAS_EMPLEADO = Object.freeze({
  TIPOS_DOCUMENTO: Object.freeze(['CC', 'CE', 'PPT']),
  ORDENES: Object.freeze(['nombre', '-nombre', 'apellido', '-apellido', 'fechaIngreso', '-fechaIngreso'])
});

/** Spec 010 (RN-17). */
const REGLAS_SERVICIO = Object.freeze({
  CATEGORIAS: Object.freeze(['alquiler_espacio', 'servicio_adicional']),
  FORMATOS_IMAGEN: Object.freeze(['jpg', 'jpeg', 'png', 'webp']),
  TAMANO_IMAGEN_BYTES: 2 * 1024 * 1024,
  PRECIO_MAXIMO: 99999999.99,
  ORDENES: Object.freeze(['nombre', '-nombre', 'precio', '-precio'])
});

/** Spec 009 (RN-15, RN-16, RNF-SAF-02). */
const REGLAS_INGRESO = Object.freeze({
  /** Antes de esta hora, la operacion pertenece a la noche del dia anterior (TBD-06: horario por confirmar). */
  HORA_CORTE_NOCHE: 12,
  SEGUNDOS_DOBLE_LECTURA: 10,
  TIPO: Object.freeze({ ENTRADA: 'entrada', SALIDA: 'salida' }),
  METODO: Object.freeze({ QR: 'qr', MANUAL: 'manual' }),
  MOTIVO: Object.freeze({
    QR_INVALIDO: 'qr_invalido',
    QR_INACTIVO: 'qr_inactivo',
    CLIENTE_INACTIVO: 'cliente_inactivo',
    MENOR_EDAD: 'menor_edad',
    AFORO_COMPLETO: 'aforo_completo',
    YA_ADENTRO: 'ya_adentro'
  }),
  PUERTA_POR_DEFECTO: 'Principal'
});

/** Spec 008 (RN-14). */
const REGLAS_VIP = Object.freeze({
  MOTIVO_VENCIMIENTO: 'Vencimiento',
  MULTIPLICADOR_MAXIMO: 10,
  /** Beneficios de quien no es VIP (o tiene la condicion inactiva). */
  SIN_BENEFICIOS: Object.freeze({ esVip: false, nivel: null, descuentoReservas: 0, descuentoConsumo: 0, multiplicadorPuntos: 1, accesoPrioritario: false })
});

/** Spec 007 (RN-02, RN-12, RN-13). */
const REGLAS_CLIENTE = Object.freeze({
  EDAD_MINIMA: 18,
  TIPOS_DOCUMENTO: Object.freeze(['CC', 'CE', 'PAS', 'PPT']),
  PATRON_DOCUMENTO: /^[0-9A-Za-z-]{5,15}$/,
  PATRON_TELEFONO: /^\d{10}$/,
  CATEGORIA_POR_DEFECTO: 'General',
  ORDENES_CATEGORIA: Object.freeze(['nombre', '-nombre', 'fechaCreacion', '-fechaCreacion']),
  ORDENES: Object.freeze(['nombre', '-nombre', 'fechaCreacion', '-fechaCreacion', 'documento'])
});

/** Spec 006 (RN-10, RN-11). */
const REGLAS_COMPRA = Object.freeze({
  ESTADO: Object.freeze({ PENDIENTE: 'pendiente', APROBADA: 'aprobada', PAGADA: 'pagada', RECIBIDA: 'recibida', ANULADA: 'anulada' }),
  ESTADOS: Object.freeze(['pendiente', 'aprobada', 'pagada', 'recibida', 'anulada']),
  /** RN-10: estado -> estados siguientes validos. */
  TRANSICIONES: Object.freeze({
    pendiente: Object.freeze(['aprobada', 'anulada']),
    aprobada: Object.freeze(['pagada', 'anulada']),
    pagada: Object.freeze(['recibida', 'anulada']),
    recibida: Object.freeze([]),
    anulada: Object.freeze([])
  }),
  EDITABLES: Object.freeze(['pendiente', 'aprobada']),
  PERIODOS: Object.freeze(['diario', 'semanal', 'mensual', 'anual']),
  COSTO_MAXIMO: 99999999.99,
  ORDENES: Object.freeze(['fecha', '-fecha', 'numero', '-numero', 'total', '-total'])
});

/** Agrupacion por periodo de los reportes (006, 017...). Expresiones SQL fijas, nunca del cliente. */
const PERIODOS_SQL = Object.freeze({
  diario: (col) => `DATE_FORMAT(${col}, '%Y-%m-%d')`,
  semanal: (col) => `DATE_FORMAT(${col}, '%x-S%v')`,
  mensual: (col) => `DATE_FORMAT(${col}, '%Y-%m')`,
  anual: (col) => `DATE_FORMAT(${col}, '%Y')`
});

/** Spec 005 (HU-25..HU-32, RN-08, RN-09). */
const REGLAS_PRODUCTO = Object.freeze({
  TIPOS: Object.freeze(['licor', 'cerveza', 'coctel', 'bebida_sin_alcohol', 'snack', 'insumo']),
  ESTADO: Object.freeze({ ACTIVO: 'activo', INACTIVO: 'inactivo', AGOTADO: 'agotado' }),
  ESTADOS_MANUALES: Object.freeze(['activo', 'inactivo']),
  ESTADOS: Object.freeze(['activo', 'inactivo', 'agotado']),
  NIVELES: Object.freeze(['rojo', 'amarillo', 'verde']),
  /** "Cerca del minimo": hasta el 20 % del rango minimo-maximo por encima del minimo. */
  PORCENTAJE_CERCA_MINIMO: 0.2,
  PRECIO_MAXIMO: 99999999.99,
  MOVIMIENTO: Object.freeze({
    INICIAL: 'inicial',
    COMPRA: 'compra',
    VENTA: 'venta',
    PEDIDO: 'pedido',
    AJUSTE_ENTRADA: 'ajuste_entrada',
    AJUSTE_SALIDA: 'ajuste_salida',
    ANULACION: 'anulacion'
  }),
  FRECUENCIAS: Object.freeze(['inmediata', 'diaria', 'semanal']),
  ORDENES: Object.freeze(['nombre', '-nombre', 'codigo', '-codigo', 'existencia', '-existencia'])
});

/** Spec 004 (HU-20, FR-002, FR-005). */
const REGLAS_PROVEEDOR = Object.freeze({
  TIPOS_DOCUMENTO: Object.freeze(['NIT', 'CC', 'CE']),
  PATRON_DOCUMENTO: /^[0-9A-Za-z-]{5,15}$/,
  PATRON_TELEFONO: /^\d{10}$/,
  ESTADOS: Object.freeze(['activo', 'inactivo', 'suspendido']),
  TIPOS_SOPORTE: Object.freeze(['RUT', 'camara_comercio', 'contrato', 'certificacion', 'otro']),
  FORMATOS_SOPORTE: Object.freeze(['pdf', 'jpg', 'png']),
  TAMANO_MAXIMO_BYTES: 5 * 1024 * 1024,
  ORDENES: Object.freeze(['razonSocial', '-razonSocial', 'fechaCreacion', '-fechaCreacion', 'estado', '-estado'])
});

/** RN-06 / RNF-SEG-05 (spec 003). */
const REGLAS_ACCESO = Object.freeze({
  INTENTOS_MAXIMOS: 3,
  MINUTOS_BLOQUEO: 15,
  MINUTOS_ENLACE: 30,
  TIPO: Object.freeze({
    LOGIN: 'login',
    LOGOUT: 'logout',
    RECUPERAR: 'recuperar_password',
    RESTABLECER: 'restablecer_password'
  }),
  RESULTADO: Object.freeze({ EXITOSO: 'exitoso', FALLIDO: 'fallido' }),
  /** FR-001: pantalla inicial segun el rol. */
  PANTALLA_POR_ROL: Object.freeze({
    Administrador: 'tablero',
    'Personal de ingreso': 'ingreso',
    Cliente: 'portal-cliente'
  }),
  PANTALLA_DEFECTO: 'tablero'
});

/** Validaciones de la spec 002 (HU-10) y politica de contrasenas (RNF-SEG-02). */
const REGLAS_USUARIO = Object.freeze({
  NOMBRE_USUARIO_MINIMO: 4,
  NOMBRE_USUARIO_MAXIMO: 30,
  PATRON_NOMBRE_USUARIO: /^[A-Za-z0-9._]+$/,
  NOMBRE_MAXIMO: 45,
  EMAIL_MAXIMO: 120,
  TELEFONO_PATRON: /^\+?\d{7,15}$/,
  CONTRASENA_MINIMO: 8,
  CONTRASENA_MAXIMO: 72, // limite de bcrypt
  COSTO_BCRYPT: 10,
  ORDENES: Object.freeze(['nombreUsuario', '-nombreUsuario', 'fechaCreacion', '-fechaCreacion', 'estado', '-estado'])
});

/** Reglas de longitud y formato de la spec 001 (validaciones HU-01, HU-06). */
const REGLAS_ROL = Object.freeze({
  NOMBRE_MINIMO: 3,
  NOMBRE_MAXIMO: 40,
  DESCRIPCION_MAXIMO: 150,
  ORDENES: Object.freeze(['nombre', '-nombre', 'estado', '-estado'])
});

const REGLAS_PERMISO = Object.freeze({
  NOMBRE_MAXIMO: 60,
  DESCRIPCION_MAXIMO: 150,
  // modulo.accion en minusculas, p. ej. ventas.crear o roles.cambiar_estado
  PATRON_NOMBRE: /^[a-z][a-z_]*\.[a-z][a-z_]*$/
});

/** Modulos y acciones registrados en la bitacora. */
const BITACORA = Object.freeze({
  MODULO_ROLES: 'roles',
  MODULO_PERMISOS: 'permisos',
  MODULO_USUARIOS: 'usuarios',
  ENTIDAD_ROL: 'rol',
  ENTIDAD_PERMISO: 'permiso',
  ENTIDAD_USUARIO: 'usuario',
  MODULO_PROVEEDORES: 'proveedores',
  ENTIDAD_PROVEEDOR: 'proveedor',
  ADJUNTAR_DOCUMENTO: 'adjuntar_documento',
  MODULO_PRODUCTOS: 'productos',
  ENTIDAD_PRODUCTO: 'producto',
  ENTIDAD_CONFIG_ALERTAS: 'config_alertas_stock',
  DEFINIR_LIMITES: 'definir_limites',
  AJUSTAR_EXISTENCIAS: 'ajustar_existencias',
  EXISTENCIA_INICIAL: 'existencia_inicial',
  MODULO_COMPRAS: 'compras',
  ENTIDAD_COMPRA: 'compra',
  ADJUNTAR: 'adjuntar',
  MODULO_CLIENTES: 'clientes',
  ENTIDAD_CLIENTE: 'cliente',
  ENTIDAD_CATEGORIA_CLIENTE: 'categoria_cliente',
  REGISTRO_EN_LINEA: 'registro_en_linea',
  VINCULAR_CUENTA: 'vincular_cuenta',
  GENERAR_QR: 'generar_qr',
  MODULO_VIP: 'clientes_vip',
  ENTIDAD_CLIENTE_VIP: 'cliente_vip',
  ENTIDAD_NIVEL_VIP: 'nivel_vip',
  MODULO_INGRESOS: 'ingresos',
  ENTIDAD_QR: 'codigo_qr',
  ENTIDAD_CONFIG_AFORO: 'config_aforo',
  MODULO_SERVICIOS: 'servicios',
  ENTIDAD_SERVICIO: 'servicio',
  MODULO_EMPLEADOS: 'empleados',
  ENTIDAD_EMPLEADO: 'empleado',
  ENTIDAD_CATEGORIA_EMPLEADO: 'categoria_empleado',
  MODULO_AGENDA_EMPLEADOS: 'agenda_empleados',
  ENTIDAD_AGENDA_EMPLEADO: 'agenda_empleado',
  MODULO_RESERVAS: 'reservas',
  ENTIDAD_RESERVA: 'reserva',
  ENTIDAD_ESPACIO: 'espacio',
  ELIMINAR: 'eliminar',
  MODULO_EVENTOS: 'eventos',
  ENTIDAD_EVENTO: 'evento',
  ENTIDAD_FICHA: 'ficha_tecnica',
  ENTIDAD_TEMATICA: 'tematica',
  REGISTRAR_SERVICIO: 'registrar_servicio',
  ENTIDAD_AGENDA_EVENTO: 'agenda_evento',
  ASIGNAR: 'asignar',
  SOLICITAR_FIESTA: 'solicitar_fiesta',
  MODULO_PEDIDOS: 'pedidos',
  ENTIDAD_PEDIDO: 'pedido',
  ASOCIAR_CLIENTE: 'asociar_cliente',
  MODULO_VENTAS: 'ventas',
  ENTIDAD_VENTA: 'venta',
  ANULAR: 'anular',
  ENVIAR_COMPROBANTE: 'enviar_comprobante',
  MODULO_NOTIFICACIONES: 'notificaciones',
  ENTIDAD_CAMPANA: 'campana',
  ENTIDAD_PLANTILLA: 'plantilla_mensaje',
  ENTIDAD_LISTA: 'lista_destinatarios',
  ENTIDAD_VINCULO: 'vinculo_telegram',
  ENTIDAD_CONFIG_CUMPLEANOS: 'config_cumpleanos',
  DUPLICAR: 'duplicar',
  VINCULAR: 'vincular',
  DESVINCULAR: 'desvincular',
  ENTIDAD_BOT: 'bot_telegram',
  CONFIGURAR_BOT: 'configurar_bot',
  CAMBIAR_POLLING: 'cambiar_polling',
  MENSAJE_PRUEBA: 'mensaje_prueba',
  BAJA: 'baja',
  ACTUALIZAR_MIEMBROS: 'actualizar_miembros',
  MODULO_PUNTOS: 'programa_puntos',
  ENTIDAD_REGLA_PUNTOS: 'regla_puntos',
  ENTIDAD_RECOMPENSA: 'recompensa',
  ENTIDAD_MOVIMIENTO_PUNTOS: 'movimiento_puntos',
  CANJEAR: 'canjear',
  CREAR: 'crear',
  ACTUALIZAR: 'actualizar',
  CAMBIAR_ESTADO: 'cambiar_estado',
  ASIGNAR_PERMISOS: 'asignar_permisos'
});

module.exports = {
  REGLAS_BOT_TELEGRAM,
  HTTP,
  CODIGO_ERROR,
  ESTADO,
  ESTADOS,
  LIMITES,
  ROLES_SISTEMA,
  PERMISOS,
  REGLAS_ROL,
  REGLAS_PERMISO,
  REGLAS_USUARIO,
  REGLAS_ACCESO,
  REGLAS_PROVEEDOR,
  REGLAS_PRODUCTO,
  REGLAS_COMPRA,
  REGLAS_CLIENTE,
  REGLAS_VIP,
  REGLAS_INGRESO,
  REGLAS_SERVICIO,
  REGLAS_EMPLEADO,
  REGLAS_AGENDA,
  REGLAS_RESERVA,
  REGLAS_EVENTO,
  REGLAS_AGENDA_EVENTO,
  REGLAS_PEDIDO,
  REGLAS_VENTA,
  REGLAS_NOTIFICACION,
  EMPRESA,
  PERIODOS_SQL,
  BITACORA
};
