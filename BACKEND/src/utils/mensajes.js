/**
 * utils/mensajes.js
 * ---------------------------------------------------------------------
 * Catalogo central de mensajes. Los textos entre comillas latinas de las
 * specs (p. ej. «Rol registrado correctamente») se copian tal cual aqui
 * para que las pruebas puedan verificarlos.
 */

const MENSAJES = Object.freeze({
  EXITO: Object.freeze({
    LISTA: (entidad) => `Lista de ${entidad} obtenida correctamente.`,
    DETALLE: (entidad) => `${entidad} encontrado correctamente.`
  }),

  VALIDACION: Object.freeze({
    CUERPO_VACIO: 'El cuerpo de la peticion no puede estar vacio.',
    DATOS_INVALIDOS: 'Los datos enviados no son validos.',
    REQUERIDO: (campo) => `El campo "${campo}" es obligatorio.`,
    TEXTO: (campo) => `El campo "${campo}" debe ser texto.`,
    LONGITUD: (campo, min, max) =>
      `El campo "${campo}" debe tener entre ${min} y ${max} caracteres.`,
    LONGITUD_MAXIMA: (campo, max) => `El campo "${campo}" no puede superar ${max} caracteres.`,
    FORMATO: (campo, ejemplo) => `El campo "${campo}" no tiene el formato esperado (${ejemplo}).`,
    VALOR_PERMITIDO: (campo, valores) =>
      `El campo "${campo}" solo admite estos valores: ${valores.join(', ')}.`,
    LISTA: (campo) => `El campo "${campo}" debe ser una lista.`,
    LISTA_MINIMO: (campo, min) => `El campo "${campo}" debe tener al menos ${min} elemento(s).`,
    LISTA_IDS: (campo) => `El campo "${campo}" solo admite numeros enteros positivos.`,
    LISTA_REPETIDOS: (campo) => `El campo "${campo}" tiene valores repetidos.`,
    EMAIL: (campo) => `El campo "${campo}" debe ser un correo electronico valido.`,
    ENTERO: (campo) => `El campo "${campo}" debe ser un numero entero.`,
    NUMERO: (campo) => `El campo "${campo}" debe ser un numero.`,
    DECIMALES: (campo, n) => `El campo "${campo}" admite como maximo ${n} decimales.`,
    MINIMO: (campo, min) => `El campo "${campo}" debe ser mayor o igual a ${min}.`,
    MAXIMO: (campo, max) => `El campo "${campo}" debe ser menor o igual a ${max}.`,
    BOOLEANO: (campo) => `El campo "${campo}" debe ser true o false.`,
    ID_CAMPO: (campo) => `El campo "${campo}" debe ser un identificador entero positivo.`,
    NO_MODIFICABLE: (campo) => `El campo "${campo}" no se puede modificar.`,
    RANGO_FECHAS: 'La fecha "desde" no puede ser posterior a la fecha "hasta".',
    SOLO_JSON: 'Los reportes se entregan solo en formato json (las exportaciones se hacen en el frontend).',
    ID_INVALIDO: (campo) => `El parametro "${campo}" de la URL debe ser un numero entero positivo.`,
    SIN_CAMPOS: (admitidos) =>
      `Debe enviar al menos un campo valido para actualizar. Campos admitidos: ${admitidos.join(', ')}.`
  }),

  AUTH: Object.freeze({
    TOKEN_REQUERIDO: 'Debe iniciar sesion: falta el token de acceso.',
    TOKEN_INVALIDO: 'El token de acceso no es valido o ya expiro.',
    USUARIO_INACTIVO: 'El usuario no existe o esta inactivo.',
    ACCESO_DENEGADO: 'Acceso denegado',
    SESION_CERRADA: 'La sesion fue cerrada. Inicie sesion de nuevo.',
    // 003-gestion-acceso
    LOGIN_EXITOSO: 'Inicio de sesion exitoso',
    CREDENCIALES_INVALIDAS: 'Usuario o contraseña incorrectos',
    CUENTA_INACTIVA: 'La cuenta o su rol estan inactivos. Contacte al Administrador.',
    CUENTA_BLOQUEADA: (minutos, hora) =>
      `La cuenta esta bloqueada por ${minutos} minutos por intentos fallidos. Intente de nuevo despues de las ${hora}.`,
    RECUPERAR_GENERICO: 'Si la cuenta existe, enviaremos a su correo un enlace para restablecer la contraseña.',
    ENLACE_INVALIDO: 'El enlace expiró o ya fue usado',
    CONTRASENA_ACTUALIZADA: 'Contraseña actualizada',
    CONFIRMACION_DIFERENTE: 'La confirmacion no coincide con la contraseña',
    LOGOUT: 'Sesion cerrada correctamente',
    ACCESOS: 'Bitacora de accesos obtenida correctamente.',
    CORREO_RECUPERAR_ASUNTO: 'Restablecer su contraseña',
    CORREO_RECUPERAR_TEXTO: (nombre, enlace, minutos) =>
      `Hola ${nombre}. Para crear una nueva contraseña abra este enlace (vence en ${minutos} minutos y sirve una sola vez): ${enlace}`,
    CORREO_CAMBIO_ASUNTO: 'Su contraseña fue cambiada',
    CORREO_CAMBIO_TEXTO: (nombre) =>
      `Hola ${nombre}. Le informamos que la contraseña de su cuenta fue cambiada. Si no fue usted, contacte al Administrador.`
  }),

  ROL: Object.freeze({
    REGISTRADO: 'Rol registrado correctamente',
    ACTUALIZADO: 'Rol actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del rol actualizado a ${estado}`,
    PERMISOS_ACTUALIZADOS: 'Permisos del rol actualizados correctamente',
    MATRIZ: 'Permisos del rol obtenidos correctamente.',
    NO_ENCONTRADO: 'No se encontró el rol',
    NO_EXISTE: (id) => `No existe un rol con id ${id}.`,
    DUPLICADO: 'Ya existe un rol con ese nombre',
    SIN_PERMISOS: 'El rol necesita al menos un permiso',
    PERMISOS_INVALIDOS: 'Algunos permisos no existen o estan inactivos.',
    PERMISO_NO_EXISTE: (id) => `El permiso ${id} no existe.`,
    PERMISO_INACTIVO: (id) => `El permiso ${id} esta inactivo.`,
    MISMO_ESTADO: (estado) => `El rol ya esta ${estado}.`,
    ES_BASE: 'Los roles base (Administrador, Empleado, Cliente) no se pueden inactivar.',
    TIENE_USUARIOS: (n) => `No se puede inactivar el rol porque tiene ${n} usuario(s) activo(s).`
  }),

  PERMISO: Object.freeze({
    REGISTRADO: 'Permiso registrado correctamente',
    ACTUALIZADO: 'Permiso actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del permiso actualizado a ${estado}`,
    MODULOS: 'Modulos de permisos obtenidos correctamente.',
    NO_EXISTE: (id) => `No existe un permiso con id ${id}.`,
    DUPLICADO: 'Ya existe un permiso con ese nombre',
    MISMO_ESTADO: (estado) => `El permiso ya esta ${estado}.`,
    ASOCIADO: (n) => `No se puede inactivar el permiso porque esta asociado a ${n} rol(es).`,
    SOLO_ADMINISTRADOR: 'Solo el Administrador puede cambiar el estado de los permisos.',
    CORREO_INACTIVADO_ASUNTO: (nombre) => `Permiso inactivado: ${nombre}`,
    CORREO_INACTIVADO_TEXTO: (nombre, quien) =>
      `El permiso "${nombre}" fue inactivado por ${quien} y ya no se ofrece en la matriz de permisos.`
  }),

  USUARIO: Object.freeze({
    REGISTRADO: 'Usuario registrado correctamente',
    ACTUALIZADO: 'Usuario actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del usuario actualizado a ${estado}`,
    ESTADO_MASIVO: (ok, total) => `Se actualizo el estado de ${ok} de ${total} usuario(s).`,
    NO_EXISTE: (id) => `No existe un usuario con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron usuarios',
    NOMBRE_USUARIO_DUPLICADO: 'Ya existe un usuario con ese nombre de usuario',
    CORREO_DUPLICADO: 'Ya existe un usuario con ese correo',
    NOMBRE_USUARIO_NO_MODIFICABLE: 'El nombre de usuario no se puede modificar',
    CONTRASENA_POLITICA:
      'La contrasena debe tener minimo 8 caracteres, con al menos una mayuscula, una minuscula, un numero y un caracter especial',
    ROL_NO_EXISTE: (id) => `El rol ${id} no existe.`,
    ROL_INACTIVO: (id) => `El rol ${id} esta inactivo.`,
    MISMO_ESTADO: (estado) => `El usuario ya esta ${estado}.`,
    UNICO_ADMINISTRADOR: 'No se puede inactivar ni cambiar de rol al unico Administrador activo',
    PROPIO_ESTADO: 'No puede cambiar su propio estado en un cambio masivo',
    HISTORIAL: 'Historial del usuario obtenido correctamente.',
    REPORTE: 'Reporte de usuarios generado correctamente.'
  }),

  PROVEEDOR: Object.freeze({
    REGISTRADO: 'Proveedor registrado correctamente',
    ACTUALIZADO: 'Proveedor actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del proveedor actualizado a ${estado}`,
    DOCUMENTO_REGISTRADO: 'Documento asociado al proveedor correctamente',
    NO_EXISTE: (id) => `No existe un proveedor con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron proveedores',
    DUPLICADO: 'Ya existe un proveedor con ese numero de documento',
    MISMO_ESTADO: (estado) => `El proveedor ya esta ${estado}.`,
    NOTA_REQUERIDA: 'El cambio de estado necesita una nota que lo justifique',
    TAMANO_MAXIMO: 'El documento supera el tamano maximo de 5 MB',
    FORMATO_SOPORTE: 'El documento debe ser PDF, JPG o PNG',
    NO_DISPONIBLE: 'El proveedor esta inactivo o suspendido y no puede recibir compras nuevas',
    REPORTE: 'Reporte de proveedores generado correctamente.'
  }),

  PRODUCTO: Object.freeze({
    REGISTRADO: 'Producto registrado correctamente',
    ACTUALIZADO: 'Producto actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del producto actualizado a ${estado}`,
    EXISTENCIA_INICIAL: 'Existencia inicial registrada correctamente',
    AJUSTE: 'Ajuste de existencias registrado correctamente',
    LIMITES: 'Limites de stock actualizados correctamente',
    KARDEX: 'Movimientos del producto obtenidos correctamente.',
    ALERTAS: 'Productos en alerta de stock obtenidos correctamente.',
    REPORTE: 'Reporte de inventario generado correctamente.',
    NO_EXISTE: (id) => `No existe un producto con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron productos',
    DUPLICADO: 'Ya existe un producto con ese codigo',
    LIMITES_INVALIDOS: 'El stock minimo debe ser menor que el stock maximo',
    YA_TIENE_INICIAL: 'El producto ya tiene existencias iniciales. Use Ajustar existencias.',
    NEGATIVO: (disponible) => `El movimiento dejaria la existencia negativa. Existencia disponible: ${disponible}.`,
    SOBRE_MAXIMO: (maximo, resultado) => `El ajuste dejaria la existencia en ${resultado}, por encima del maximo (${maximo}).`,
    MISMO_ESTADO: (estado) => `El producto ya esta ${estado}.`,
    NO_DISPONIBLE: (nombre) => `El producto "${nombre}" no esta disponible para la venta.`,
    CORREO_ASUNTO: (n) => `Alerta de stock minimo: ${n} producto(s)`,
    CORREO_LINEA: (p) => `- ${p.codigo} ${p.nombre}: existencia ${p.existencia}, minimo ${p.stockMinimo}`
  }),

  CONFIG_ALERTAS: Object.freeze({
    OBTENIDA: 'Configuracion de alertas de stock obtenida correctamente.',
    ACTUALIZADA: 'Configuracion de alertas de stock actualizada correctamente',
    CORREO_INVALIDO: (correo) => `El correo "${correo}" no tiene un formato valido.`,
    RESUMEN: (n) => `Resumen de alertas procesado: ${n} producto(s) en alerta.`
  }),

  COMPRA: Object.freeze({
    REGISTRADA: 'Compra registrada correctamente',
    ACTUALIZADA: 'Compra actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la compra actualizado a ${estado}`,
    ADJUNTO_REGISTRADO: 'Adjunto asociado a la compra correctamente',
    NO_EXISTE: (id) => `No existe una compra con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron compras con esos criterios',
    SIN_PRODUCTOS: 'La compra necesita al menos un producto',
    PRODUCTO_REPETIDO: (id) => `El producto ${id} esta repetido en la compra.`,
    PRODUCTO_NO_EXISTE: (id) => `El producto ${id} no existe.`,
    FECHA_FUTURA: 'La fecha de compra no puede ser futura',
    NO_EDITABLE: (estado) => `Una compra ${estado} no se puede editar. Solo se editan compras pendientes o aprobadas.`,
    FECHA_SOLO_ADMIN: 'Solo el Administrador puede cambiar la fecha de la compra',
    FECHA_SOLO_PENDIENTE: 'La fecha de compra solo se corrige mientras la compra esta pendiente',
    TRANSICION_INVALIDA: (actual, nuevo, validos) =>
      `Una compra ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length > 0 ? validos.join(', ') : 'ninguno'}.`,
    ANULAR_RECIBIDA: 'Una compra recibida no se puede anular; corrija las existencias con un ajuste.',
    REPORTE: 'Reporte de compras generado correctamente.'
  }),

  CATEGORIA_CLIENTE: Object.freeze({
    REGISTRADA: 'Categoria de clientes registrada correctamente',
    ACTUALIZADA: 'Categoria de clientes actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la categoria actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe una categoria de clientes con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron categorias de clientes',
    DUPLICADA: 'Ya existe una categoria de clientes con ese nombre',
    MISMO_ESTADO: (estado) => `La categoria ya esta ${estado}.`,
    INACTIVA: 'La categoria esta inactiva y no se le pueden asignar clientes'
  }),

  CLIENTE: Object.freeze({
    CIUDAD_DE_LISTA: 'Elija el departamento y el municipio de la lista (DIVIPOLA del DANE).',
    REGISTRADO: 'Cliente registrado correctamente',
    ACTUALIZADO: 'Cliente actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del cliente actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe un cliente con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron clientes',
    DOCUMENTO_DUPLICADO: 'Ya existe un cliente con ese numero de documento',
    CORREO_DUPLICADO: 'Ya existe un cliente o usuario con ese correo',
    MENOR_DE_EDAD: 'Solo se registran personas mayores de 18 años',
    SIN_AUTORIZACION: 'Debe aceptar el tratamiento de datos personales (Ley 1581 de 2012)',
    MISMO_ESTADO: (estado) => `El cliente ya esta ${estado}.`,
    INACTIVO: 'El cliente esta inactivo',
    REGISTRO_EXITOSO: 'Cuenta de cliente creada correctamente',
    CUENTA_EXISTENTE: 'Ya existe una cuenta para ese numero de documento. Inicie sesion o recupere su contraseña.',
    PERFIL: 'Perfil obtenido correctamente.',
    PERFIL_ACTUALIZADO: 'Perfil actualizado',
    NO_MODIFICABLE: (campo) => `El campo "${campo}" no se puede modificar desde el perfil.`,
    SIN_FICHA: 'Su usuario no tiene una ficha de cliente asociada',
    QR: 'Codigo QR vigente obtenido correctamente.',
    SIN_QR: 'El cliente no tiene un codigo QR activo',
    REPORTE: 'Reporte de clientes generado correctamente.',
    CORREO_CUENTA_ASUNTO: 'Tu cuenta de Ibiza Night Club',
    CORREO_CUENTA_TEXTO: (nombre, usuario, contrasena) =>
      `Hola ${nombre}, te registramos como cliente de Ibiza Night Club y creamos tu cuenta.\n\nUsuario: ${usuario}\nContrasena temporal: ${contrasena}\n\nIngresa y cambiala desde "Olvide mi contrasena". Con tu cuenta ves tu QR de ingreso, tus reservas, pedidos y puntos.`,
    CORREO_BIENVENIDA_ASUNTO: 'Bienvenido a la discoteca',
    CORREO_BIENVENIDA_TEXTO: (nombre) =>
      `Hola ${nombre}. Tu cuenta de cliente quedo creada. En "Mi QR" encuentras el codigo para presentar en la puerta.`
  }),

  NIVEL_VIP: Object.freeze({
    REGISTRADO: 'Nivel VIP registrado correctamente',
    ACTUALIZADO: 'Nivel VIP actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del nivel VIP actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe un nivel VIP con id ${id}.`,
    DUPLICADO: 'Ya existe un nivel VIP con ese nombre',
    INACTIVO: 'El nivel VIP esta inactivo',
    MISMO_ESTADO: (estado) => `El nivel VIP ya esta ${estado}.`,
    TIENE_VIP: (n) => `No se puede inactivar el nivel porque tiene ${n} cliente(s) VIP activo(s).`
  }),

  CLIENTE_VIP: Object.freeze({
    REGISTRADO: 'Cliente VIP registrado correctamente',
    ACTUALIZADO: 'Cliente VIP actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado VIP actualizado a ${estado}`,
    ADJUNTO: 'Documento asociado a la condicion VIP correctamente',
    NO_EXISTE: (id) => `No existe un cliente VIP con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron clientes VIP',
    YA_ES_VIP: 'El cliente ya tiene una condicion VIP registrada',
    CLIENTE_REQUERIDO: 'Envie "idCliente" de un cliente existente o los datos del nuevo cliente en "cliente"',
    MOTIVO_REQUERIDO: 'Debe indicar la razon para inactivar la condicion VIP',
    MISMO_ESTADO: (estado) => `La condicion VIP ya esta ${estado}.`,
    FECHA_FIN: 'La fecha de fin no puede ser anterior a la fecha de inicio',
    REPORTE: 'Reporte de clientes VIP generado correctamente.'
  }),

  INGRESO: Object.freeze({
    PERMITIDO: 'Permitido',
    DENEGADO: (motivo) => `Denegado: ${motivo}`,
    MOTIVOS: Object.freeze({
      qr_invalido: 'Código QR no válido',
      qr_inactivo: 'El código QR está inactivo',
      cliente_inactivo: 'El cliente está inactivo',
      menor_edad: 'El cliente es menor de edad o no tiene fecha de nacimiento',
      aforo_completo: 'Se alcanzó el aforo máximo',
      ya_adentro: 'El cliente ya está adentro esta noche'
    }),
    QR_NO_VALIDO: 'Código QR no válido',
    DOBLE_LECTURA: 'Lectura repetida: se muestra el resultado anterior',
    SALIDA: 'Salida registrada correctamente',
    SIN_ENTRADA: 'El cliente no tiene una entrada abierta esta noche',
    IDENTIFICAR: 'Envie "token" (QR) o "idCliente" (registro manual)',
    CLIENTE_EXISTENTE: 'El documento ya esta registrado: se muestra el cliente existente',
    REGISTRO_RAPIDO: 'Persona registrada en la puerta y entrada permitida (sin cuenta).',
    OCUPACION: 'Ocupacion de la noche obtenida correctamente.',
    ALERTA_AFORO: (porcentaje) => `Alerta: la ocupacion llego al ${porcentaje} % del aforo`,
    CONSULTA_QR: 'Informacion del cliente del codigo QR',
    QR_GENERADO: 'Codigo QR generado correctamente; el anterior quedo inactivo',
    QR_DESACTIVADO: 'Codigo QR desactivado correctamente',
    QR_YA_INACTIVO: 'El codigo QR ya esta inactivo',
    QR_SOLO_INACTIVAR: 'Un codigo QR inactivo no se reactiva: genere uno nuevo',
    QR_NO_EXISTE: (id) => `No existe un codigo QR con id ${id}.`,
    AFORO: 'Configuracion de aforo obtenida correctamente.',
    AFORO_ACTUALIZADO: 'Configuracion de aforo actualizada correctamente',
    REPORTE: 'Reporte de afluencia generado correctamente.'
  }),

  SERVICIO: Object.freeze({
    REGISTRADO: 'Servicio registrado correctamente',
    ACTUALIZADO: 'Servicio actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del servicio actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe un servicio con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron servicios',
    DUPLICADO: 'Ya existe un servicio con ese nombre',
    MISMO_ESTADO: (estado) => `El servicio ya esta ${estado}.`,
    INACTIVO: (nombre) => `El servicio "${nombre}" esta inactivo y no se puede ofrecer`,
    IMAGEN_FORMATO: 'La imagen debe ser JPG, PNG o WEBP',
    IMAGEN_TAMANO: 'La imagen supera el tamano maximo de 2 MB',
    REPORTE: 'Reporte de servicios generado correctamente.'
  }),

  CATEGORIA_EMPLEADO: Object.freeze({
    REGISTRADA: 'Categoria de empleado registrada correctamente',
    ACTUALIZADA: 'Categoria de empleado actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la categoria de empleado actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe una categoria de empleado con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron categorias de empleado',
    DUPLICADA: 'Ya existe una categoria de empleado con ese nombre',
    MISMO_ESTADO: (estado) => `La categoria de empleado ya esta ${estado}.`,
    INACTIVA: 'La categoria de empleado esta inactiva y no se le pueden asignar empleados'
  }),

  EMPLEADO: Object.freeze({
    REGISTRADO: 'Empleado registrado correctamente',
    ACTUALIZADO: 'Empleado actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del empleado actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe un empleado con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron empleados',
    DOCUMENTO_DUPLICADO: 'Ya existe un empleado con ese numero de documento',
    MENOR_DE_EDAD: 'El empleado debe ser mayor de 18 años',
    INGRESO_FUTURO: 'La fecha de ingreso no puede ser futura',
    SIN_AUTORIZACION: 'Debe aceptar el tratamiento de datos personales (Ley 1581 de 2012)',
    CORREO_PARA_USUARIO: 'El empleado necesita un correo para crear su usuario',
    MISMO_ESTADO: (estado) => `El empleado ya esta ${estado}.`,
    INACTIVO: 'El empleado esta inactivo y no se puede programar',
    TURNOS_AFECTADOS: (n) => `El empleado tiene ${n} turno(s) futuro(s) afectado(s): reasignelos o cancelelos.`,
    REPORTE: 'Reporte de empleados generado correctamente.'
  }),

  AGENDA: Object.freeze({
    REGISTRADA: 'Actividad programada correctamente',
    ACTUALIZADA: 'Actividad actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la actividad actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe una actividad de agenda con id ${id}.`,
    SIN_ACTIVIDADES: 'No hay actividades programadas para esos criterios',
    CRUCE: (titulo, inicio, fin) => `El empleado ya tiene la actividad "${titulo}" de ${inicio} a ${fin} que se cruza con este horario`,
    FIN_ANTES: 'La fecha y hora de fin deben ser posteriores al inicio',
    DURACION: 'Una actividad no puede durar mas de 24 horas',
    SOLO_PROPIA: 'Solo puede gestionar actividades de su propia agenda',
    SIN_EMPLEADO: 'Su usuario no esta vinculado a un empleado',
    NO_EDITABLE: (estado) => `Una actividad ${estado} no se puede modificar`,
    TRANSICION: (actual, nuevo) => `Una actividad ${actual} no puede pasar a ${nuevo}`,
    REPORTE: 'Reporte de agenda de empleados generado correctamente.'
  }),

  ESPACIO: Object.freeze({
    REGISTRADO: 'Espacio registrado correctamente',
    ACTUALIZADO: 'Espacio actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del espacio actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe un espacio con id ${id}.`,
    DUPLICADO: 'Ya existe un espacio con ese nombre',
    MISMO_ESTADO: (estado) => `El espacio ya esta ${estado}.`,
    INACTIVO: (nombre) => `El espacio "${nombre}" esta inactivo`,
    CONFIRMAR_INACTIVACION: (n) => `El espacio tiene ${n} reserva(s) futura(s). Reenvie con "confirmar": true para inactivarlo.`,
    DISPONIBLES: 'Espacios disponibles obtenidos correctamente.'
  }),

  RESERVA: Object.freeze({
    REGISTRADA: 'Reserva registrada correctamente',
    ACTUALIZADA: 'Reserva actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la reserva actualizado a ${estado}`,
    ELIMINADA: 'Reserva eliminada correctamente',
    NO_EXISTE: (id) => `No existe una reserva con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron reservas',
    OCUPADO: 'El espacio no esta disponible en ese horario',
    CAPACIDAD: (capacidad) => `El numero de personas supera la capacidad del espacio (${capacidad})`,
    SUGERENCIA: (nombre, id) => `Disponible: ${nombre} (id ${id})`,
    SIN_SUGERENCIAS: 'No hay otros espacios disponibles para ese horario',
    PASADA: 'La fecha y hora de la reserva deben ser futuras',
    FIN_ANTES: 'La hora de fin debe ser posterior a la de inicio',
    CLIENTE_REQUERIDO: 'Envie "idCliente" de un cliente existente o los datos del nuevo cliente en "cliente"',
    NO_EDITABLE: (estado) => `Una reserva ${estado} no se puede modificar`,
    TRANSICION: (actual, nuevo, validos) => `Una reserva ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length ? validos.join(', ') : 'ninguno'}.`,
    NO_ELIMINABLE: 'Solo se eliminan reservas pendientes o canceladas; las confirmadas se cancelan',
    CANCELACION_TARDIA: 'Solo puede cancelar su reserva hasta 2 horas antes de la hora reservada',
    AJENA: 'La reserva no pertenece a su cuenta',
    REPORTE: 'Reporte de reservas generado correctamente.',
    CORREO_ASUNTO: (codigo, estado) => `Reserva ${codigo} ${estado}`,
    CORREO_TEXTO: (nombre, codigo, estado, fecha, hora, espacio) =>
      `Hola ${nombre}. Tu reserva ${codigo} para el ${fecha} a las ${hora} en ${espacio} quedo ${estado}.`
  }),

  EVENTO: Object.freeze({
    REGISTRADO: 'Evento registrado correctamente',
    ACTUALIZADO: 'Evento actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del evento actualizado a ${estado}`,
    ADJUNTO: 'Archivo asociado al evento correctamente',
    NO_EXISTE: (id) => `No existe un evento con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron eventos',
    FIN_ANTES: 'La fecha de fin debe ser posterior a la de inicio',
    CAPACIDAD_AFORO: (aforo) => `La capacidad no puede superar el aforo autorizado (${aforo})`,
    CLIENTE_REQUERIDO: 'Una fiesta privada debe tener el cliente que la solicita',
    CODIGO_NO_MODIFICABLE: 'El codigo del evento no se puede modificar',
    NO_EDITABLE: (estado) => `Un evento ${estado} no se puede modificar`,
    EN_CURSO_CAMPOS: (campos) => `Un evento en curso solo permite cambiar: ${campos.join(', ')}`,
    EN_CURSO_FIN: 'En un evento en curso la hora de fin solo se puede ampliar',
    TRANSICION: (actual, nuevo, validos) => `Un evento ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length ? validos.join(', ') : 'ninguno'}.`,
    MOTIVO_REQUERIDO: 'Debe indicar el motivo de la cancelacion',
    IMAGEN_FORMATO: 'La imagen debe ser JPG, PNG o WEBP',
    IMAGEN_TAMANO: 'La imagen supera el tamano maximo de 2 MB',
    ADJUNTO_FORMATO: 'El archivo debe ser PDF, PPTX, JPG o PNG',
    ADJUNTO_TAMANO: 'El archivo supera el tamano maximo de 10 MB',
    ASISTENTES: 'Asistentes del evento obtenidos correctamente.',
    REPORTE: 'Reporte de eventos generado correctamente.',
    CORREO_CANCELADO_ASUNTO: (nombre) => `Evento cancelado: ${nombre}`,
    CORREO_CANCELADO_TEXTO: (nombre, fecha, motivo) => `El evento "${nombre}" del ${fecha} fue cancelado. Motivo: ${motivo}.`
  }),

  FICHA: Object.freeze({
    REGISTRADA: 'Ficha tecnica registrada correctamente',
    ACTUALIZADA: 'Ficha tecnica actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la ficha tecnica actualizado a ${estado}`,
    SERVICIO_REGISTRADO: 'Servicio de la ficha actualizado correctamente',
    NO_EXISTE: (id) => `No existe una ficha tecnica con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron fichas tecnicas',
    YA_TIENE: 'El evento ya tiene una ficha tecnica',
    EVENTO_CERRADO: (estado) => `No se registra ficha para un evento ${estado}`,
    FRANJA_FUERA: 'La franja horaria debe estar dentro de las fechas del evento',
    FRANJA_ANTES: 'El fin de la franja debe ser posterior a su inicio',
    INVITADOS: (capacidad) => `Los invitados deben estar entre 0 y la capacidad del evento (${capacidad})`,
    SIN_SERVICIOS: 'La ficha necesita al menos un servicio',
    TEMATICA_REQUERIDA: 'Envie "idTematica" o el nombre de una tematica nueva en "tematica"',
    NO_EDITABLE: (estado) => `Una ficha ${estado} no se puede modificar`,
    TRANSICION: (actual, nuevo) => `Una ficha ${actual} no puede pasar a ${nuevo}`,
    SERVICIOS_PENDIENTES: 'No se puede completar la ficha: hay servicios sin registrar',
    SERVICIO_NO_ESTA: (id) => `El servicio ${id} no esta en la ficha`,
    REPORTE: 'Reporte de fichas tecnicas generado correctamente.'
  }),

  AGENDA_EVENTO: Object.freeze({
    SOLO_PROPIAS: 'Solo puede ver y gestionar las actividades en las que esta asignado',
    REGISTRADA: 'Actividad del evento programada correctamente',
    ACTUALIZADA: 'Actividad del evento actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la actividad actualizado a ${estado}`,
    ASIGNACIONES: 'Empleados y servicios de la actividad actualizados correctamente',
    NO_EXISTE: (id) => `No existe una actividad de evento con id ${id}.`,
    SIN_ACTIVIDADES: 'No hay actividades de eventos para esos criterios',
    EVENTO_CANCELADO: 'No se programan actividades en un evento cancelado o finalizado',
    FIN_ANTES: 'La hora de fin debe ser posterior a la de inicio',
    NO_EDITABLE: (estado) => `Una actividad ${estado} no se puede modificar`,
    TRANSICION: (actual, nuevo) => `Una actividad ${actual} no puede pasar a ${nuevo}`,
    NOTIFICACIONES: 'Notificaciones de la actividad obtenidas correctamente.',
    RECORDATORIOS: 'Configuracion de recordatorios obtenida correctamente.',
    RECORDATORIOS_ACTUALIZADOS: 'Configuracion de recordatorios actualizada correctamente',
    REPORTE: 'Reporte de agenda de eventos generado correctamente.'
  }),

  FIESTA: Object.freeze({
    SOLICITADA: 'Solicitud de fiesta privada registrada correctamente',
    ACTUALIZADA: 'Solicitud actualizada correctamente',
    CANCELADA: 'Solicitud cancelada correctamente',
    SERVICIOS: 'Servicios de la fiesta actualizados correctamente',
    PASADA: 'La fecha de inicio debe ser futura',
    SOLO_SOLICITADA: 'La fiesta ya no esta en estado solicitado: contacte a la discoteca para cambiarla',
    AJENA: 'La fiesta no pertenece a su cuenta',
    CARTELERA: 'Cartelera de eventos obtenida correctamente.',
    CORREO_ASUNTO: (nombre, estado) => `Tu fiesta "${nombre}" fue ${estado === 'programado' ? 'aprobada' : 'rechazada'}`,
    CORREO_TEXTO: (nombre, estado, fecha) =>
      `Hola. Tu solicitud de fiesta privada "${nombre}" para el ${fecha} fue ${estado === 'programado' ? 'aprobada y quedo programada' : 'rechazada'}.`
  }),

  PEDIDO: Object.freeze({
    REGISTRADO: 'Pedido registrado correctamente',
    ACTUALIZADO: 'Pedido actualizado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado del pedido actualizado a ${estado}`,
    CLIENTE_ASOCIADO: 'Cliente asociado al pedido correctamente',
    NO_EXISTE: (id) => `No existe un pedido con id ${id}.`,
    NO_ENCONTRADO: 'No se encontraron pedidos',
    SIN_ITEMS: 'El pedido necesita al menos un producto o servicio',
    ITEM_UNO: 'Cada linea debe tener "idProducto" o "idServicio" (solo uno)',
    SIN_EXISTENCIA: (nombre, disponible) => `No hay existencia suficiente de "${nombre}". Disponible: ${disponible}.`,
    PRODUCTO_NO_DISPONIBLE: (nombre) => `El producto "${nombre}" esta inactivo o agotado`,
    PRODUCTO_NO_EXISTE: (id) => `El producto ${id} no existe.`,
    MENOR_ALCOHOL: 'No se venden productos con alcohol a menores de 18 años',
    NO_EDITABLE: (estado) => `Un pedido ${estado} no se puede modificar`,
    TRANSICION: (actual, nuevo, validos) => `Un pedido ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length ? validos.join(', ') : 'ninguno'}.`,
    SOLO_ADMIN_CANCELA: 'Solo el Administrador puede cancelar un pedido en preparacion',
    PAGO_POR_VENTA: 'El pedido pasa a pagado al registrar su venta',
    SIN_RESERVA: 'Necesita una reserva propia confirmada para hacer un pre-pedido',
    YA_NO_EDITABLE_CLIENTE: 'Su pedido ya esta en preparacion y no se puede modificar',
    AJENO: 'El pedido no pertenece a su cuenta',
    REPORTE: 'Reporte de pedidos generado correctamente.',
    CORREO_ASUNTO: (numero) => `Pedido ${numero} recibido`,
    CORREO_TEXTO: (nombre, numero, total) => `Hola ${nombre}. Recibimos tu pedido ${numero} por $ ${total}. Te avisaremos cuando se confirme.`
  }),

  VENTA: Object.freeze({
    REGISTRADA: 'Venta registrada correctamente',
    COBRADA: 'Pedido cobrado correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la venta actualizado a ${estado}`,
    NO_EXISTE: (id) => `No existe una venta con id ${id}.`,
    NO_ENCONTRADA: 'No se encontraron ventas',
    SIN_ITEMS: 'La venta necesita al menos un producto o servicio',
    DESCUENTO_MAYOR: 'El descuento de una linea no puede superar su subtotal',
    TOTAL_CERO: 'El total de la venta debe ser mayor que cero',
    TRANSICION: (actual, nuevo, validos) => `Una venta ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length ? validos.join(', ') : 'ninguno'}.`,
    SOLO_ADMIN_ANULA: 'Solo el Administrador puede anular una venta pagada',
    MOTIVO_REQUERIDO: 'Debe indicar el motivo de la anulacion',
    PEDIDO_NO_ENTREGADO: (estado) => `Solo se cobra un pedido entregado (estado actual: ${estado})`,
    CONSUMO_MINIMO: (minimo, consumido, diferencia) =>
      `No se alcanza el consumo minimo de la reserva ($ ${minimo}): consumido $ ${consumido}, faltan $ ${diferencia}.`,
    COMPROBANTE: 'Comprobante generado correctamente.',
    COMPROBANTES: 'Comprobantes generados correctamente.',
    SOLO_PAGADAS: 'Solo se emite comprobante de ventas pagadas',
    SIN_CORREO: 'La venta no tiene un cliente con correo para enviar el comprobante',
    ENVIADO: 'Comprobante enviado al cliente',
    REPORTE: 'Reporte de ventas generado correctamente.'
  }),

  // ---------------------------------------------------------------- 018 notificaciones
  TELEGRAM: Object.freeze({
    ENLACE_GENERADO: 'Enlace de vinculacion generado. Abralo en Telegram y pulse «Iniciar».',
    ESTADO: 'Estado de su vinculo con Telegram.',
    ESTADO_BOT: 'Estado del bot de Telegram consultado en vivo.',
    DESVINCULADO: 'Telegram desvinculado: sus notificaciones llegaran por correo.',
    SIN_CONFIGURAR: 'El bot de Telegram no esta configurado (TELEGRAM_BOT_TOKEN): las notificaciones se envian por correo.',
    SIN_VINCULO: 'No tiene Telegram vinculado.',
    MOTIVO_DESVINCULADO: 'Desvinculado por el titular',
    MOTIVO_REEMPLAZADO: 'Reemplazado por un nuevo vinculo',
    BLOQUEADO: 'El usuario bloqueo el bot',
    FALLO: (detalle) => `Telegram no entrego el mensaje: ${detalle}`.slice(0, 200),
    CORREO_FALLO: 'No se pudo enviar el correo',
    SIN_CANAL: 'Sin Telegram vinculado ni correo',
    BOTON_BAJA: 'Darme de baja',
    BOTON_BAJA_CUMPLEANOS: 'No recibir felicitaciones',
    VINCULADO_BOT: '¡Listo! Tu cuenta de Ibiza Night Club quedó vinculada. Desde ahora recibirás tus notificaciones por aquí.',
    CODIGO_INVALIDO_BOT: 'Este enlace no es válido o ya venció. Genera uno nuevo desde tu perfil (Mi perfil › Telegram).',
    BIENVENIDA_BOT: 'Hola, soy el bot de Ibiza Night Club. Para recibir tus notificaciones aquí, vincula tu cuenta desde tu perfil (Mi perfil › Telegram). Escribe /ayuda para ver los comandos.',
    AYUDA_BOT: 'Comandos disponibles:\n/baja — dejar de recibir promociones\n/ayuda — ver esta ayuda',
    BAJA_BOT: (tipo) => `Listo, no recibirás más ${{ promocion: 'promociones', evento: 'invitaciones a eventos', cumpleanos: 'felicitaciones de cumpleaños' }[tipo] ?? 'mensajes de ese tipo'}. Puedes volver a suscribirte desde tu perfil.`,
    BAJA_SIN_CLIENTE_BOT: 'Este chat no está vinculado a un cliente de Ibiza Night Club.',
    BAJA_CORTA: 'Baja registrada',
    LISTO: 'Listo'
  }),

  /** Spec 022: administracion del bot desde la aplicacion. */
  BOT_TELEGRAM: Object.freeze({
    PERFIL: 'Perfil del bot de Telegram consultado en vivo.',
    PERFIL_ACTUALIZADO: 'Perfil del bot actualizado en Telegram.',
    COMANDOS_ACTUALIZADOS: 'Comandos del bot actualizados en Telegram.',
    SIN_CAMBIOS: 'Envie al menos uno de los campos: nombre, descripcion o descripcionCorta.',
    POLLING_ACTIVO: 'Recepcion de mensajes (long polling) activada.',
    POLLING_DETENIDO: 'Recepcion de mensajes (long polling) detenida. Los avisos siguen saliendo; el bot no responde comandos.',
    MENSAJE_ENVIADO: 'Mensaje de prueba entregado por Telegram.',
    TITULO_PRUEBA: 'Mensaje de prueba',
    VINCULO_NO_EXISTE: (id) => `No existe un vinculo de Telegram con id ${id}.`,
    VINCULO_INACTIVO: 'El vinculo esta inactivo: el chat ya no recibe mensajes.',
    VINCULO_YA_INACTIVO: 'El vinculo ya esta inactivo.',
    SOLO_DESVINCULAR: 'Solo se puede desvincular (estado "inactivo"): para reactivar, el titular genera un enlace nuevo.',
    MOTIVO_ADMIN: 'Desvinculado por el administrador',
    VINCULO_DESVINCULADO: 'Vinculo desactivado: el titular recibira sus avisos por correo.',
    CHAT_BLOQUEADO: 'El titular bloqueo el bot: el vinculo quedo inactivo.'
  }),

  SUSCRIPCION: Object.freeze({
    PREFERENCIAS: 'Preferencias de notificacion obtenidas correctamente.',
    ACTUALIZADAS: 'Preferencias de notificacion actualizadas',
    BAJA_OK: (tipo) => `Su baja quedo registrada: no recibira mas mensajes de tipo ${tipo}.`,
    TOKEN_INVALIDO: 'El enlace de baja no es valido',
    MOTIVO_INACTIVO: 'Cliente inactivo',
    MOTIVO_SIN_AUTORIZACION: 'Sin autorizacion para recibir promociones',
    MOTIVO_BAJA: 'Dado de baja',
    PIE_CORREO: (enlace) => `Para no recibir mas estos mensajes: ${enlace}`
  }),

  PLANTILLA: Object.freeze({
    REGISTRADA: 'Plantilla registrada correctamente',
    ACTUALIZADA: 'Plantilla actualizada correctamente',
    DUPLICADA: 'Plantilla duplicada correctamente',
    ELIMINADA: 'Plantilla eliminada correctamente',
    PRUEBA_ENVIADA: (canal) => `Mensaje de prueba enviado por ${canal}`,
    PRUEBA_FALLIDA: (motivo) => `No se pudo enviar la prueba: ${motivo}`,
    NO_EXISTE: (id) => `No existe una plantilla con id ${id}.`,
    NOMBRE_DUPLICADO: 'Ya existe una plantilla con ese nombre',
    INACTIVA: 'La plantilla esta inactiva',
    TIPO_DISTINTO: (tipo, esperado) => `La plantilla es de tipo ${tipo} y se necesita una de tipo ${esperado} o general`,
    EN_USO: 'La plantilla se usa en campanas programadas o en la felicitacion de cumpleanos: inactivela en lugar de eliminarla',
    VARIABLE_DESCONOCIDA: (desconocidas, permitidas) => `Variables no permitidas: ${desconocidas.map((v) => `{{${v}}}`).join(', ')}. Use: ${permitidas.map((v) => `{{${v}}}`).join(', ')}`,
    NOMBRE_COPIA: (nombre, n) => `${nombre} (copia${n > 1 ? ` ${n}` : ''})`,
    EVENTO_DE_PRUEBA: 'Evento de prueba'
  }),

  LISTA: Object.freeze({
    REGISTRADA: 'Lista registrada correctamente',
    ACTUALIZADA: 'Lista actualizada correctamente',
    ELIMINADA: 'Lista eliminada correctamente',
    MIEMBROS_ACTUALIZADOS: 'Miembros de la lista actualizados',
    IMPORTADA: 'Importacion de la lista terminada',
    EXPORTADA: 'Lista exportada correctamente.',
    NO_EXISTE: (id) => `No existe una lista con id ${id}.`,
    NOMBRE_DUPLICADO: 'Ya existe una lista con ese nombre',
    CRITERIOS_INVALIDOS: (criterios) => `Los criterios admitidos son: ${criterios.join(', ')}`,
    CLIENTES_NO_EXISTEN: (ids) => `No existen los clientes: ${ids.join(', ')}`,
    MIEMBROS_VACIO: 'Indique "agregar" o "quitar"',
    IMPORTACION_VACIA: 'Indique "documentos" o "ids" de los clientes a importar',
    EN_USO: 'La lista se usa en campanas y no se puede eliminar',
    AUTOMATICA: 'Esta lista es automatica: la mantiene el sistema y no se puede modificar ni eliminar',
    MES_INVALIDO: 'El mes de nacimiento debe ser un numero de 1 a 12',
    MUNICIPIO_INVALIDO: 'El municipio no esta en la lista DIVIPOLA del DANE'
  }),

  CAMPANA: Object.freeze({
    REGISTRADA: 'Campana programada correctamente',
    ACTUALIZADA: 'Campana actualizada correctamente',
    ESTADO_ACTUALIZADO: (estado) => `Estado de la campana actualizado a ${estado}`,
    ENVIADA: 'Campana enviada',
    METRICAS: 'Monitor de envios generado correctamente.',
    NO_EXISTE: (id) => `No existe una campana con id ${id}.`,
    EVENTO_REQUERIDO: 'Una notificacion de evento especial necesita "idEvento"',
    EVENTO_NO_VIGENTE: (estado) => `El evento esta ${estado}: no se puede notificar`,
    FECHA_PASADA: 'La fecha y hora de envio no puede estar en el pasado',
    SOLO_ADMIN_EVENTOS: 'Solo el Administrador puede notificar eventos especiales',
    NO_EDITABLE: (estado) => `Una campana ${estado} no se puede modificar`,
    NO_ENVIABLE: (estado) => `Una campana ${estado} no se puede enviar`,
    TRANSICION: (actual, nuevo, validos) => `Una campana ${actual} no puede pasar a ${nuevo}. Estados validos: ${validos.length ? validos.join(', ') : 'ninguno'}.`,
    LINEA_EVENTO: (nombre, fecha, hora) => `${nombre} · ${fecha} · ${hora}`,
    BOTON_VIDEO: 'Ver video',
    VIDEO: (url) => `Video: ${url}`,
    SIN_DESTINATARIOS: 'La campana se envio a 0 destinatarios: la lista no tiene clientes que puedan recibirla',
    SIN_CAMPANA: (tipo) => `Envios sin campana (${tipo})`
  }),

  CUMPLEANOS: Object.freeze({
    CONFIG: 'Configuracion de cumpleanos obtenida correctamente.',
    CONFIG_ACTUALIZADA: 'Configuracion de cumpleanos actualizada',
    PROCESADO: 'Proceso de cumpleanos ejecutado',
    TITULO_DEFECTO: '¡Feliz cumpleaños, {{nombre}}!',
    CUERPO_DEFECTO: 'En Ibiza Night Club celebramos contigo. Usa el cupón {{cupon}} y recibe {{beneficio}}.'
  }),

  // ---------------------------------------------------------------- 020 medicion y desempeno
  INDICADOR: Object.freeze({
    SIN_DATOS: 'Sin datos para el periodo',
    TOP_CLIENTES: 'Top 10 de clientes VIP y generales generado correctamente.',
    SERVICIOS: 'Servicios mas y menos solicitados generados correctamente.',
    PROGRAMACION: 'Programacion de empleados por servicio generada correctamente.',
    VENTAS_MENSUALES: 'Ventas mes a mes generadas correctamente.',
    TOP_TEMATICAS: 'Top 10 de eventos tematicos generado correctamente.',
    COMPARATIVO: 'Comparativo de eventos tematicos y fiestas privadas generado correctamente.'
  }),

  // ---------------------------------------------------------------- 019 programa de puntos
  PUNTOS: Object.freeze({
    REGLA_REGISTRADA: 'Regla de puntos registrada correctamente',
    REGLA_ACTUALIZADA: 'Regla de puntos actualizada correctamente',
    REGLA_NO_EXISTE: (id) => `No existe una regla de puntos con id ${id}.`,
    REGLA_DUPLICADA: (id) => `Ya hay una regla activa de ese tipo (regla ${id}): inactivela o editela`,
    VALOR_BASE_SOLO_POR_VALOR: 'Solo la regla por valor tiene "valorBase"',
    RECOMPENSA_REGISTRADA: 'Recompensa registrada correctamente',
    RECOMPENSA_ACTUALIZADA: 'Recompensa actualizada correctamente',
    RECOMPENSA_NO_EXISTE: (id) => `No existe una recompensa con id ${id}.`,
    RECOMPENSA_DUPLICADA: 'Ya existe una recompensa con ese nombre',
    PRODUCTO_REQUERIDO: 'Una recompensa de producto gratis necesita "idProducto"',
    DESCUENTO_REQUERIDO: 'Una recompensa de descuento necesita "valorDescuento"',
    NO_DISPONIBLE: (nombre) => `La recompensa "${nombre}" no esta disponible (inactiva o agotada)`,
    SALDO: 'Saldo de puntos obtenido correctamente.',
    CLIENTE_NO_ENCONTRADO: 'Cliente no encontrado',
    BUSQUEDA_VACIA: 'Indique "q" (id, nombre o documento) o "token" (QR)',
    SALDO_INSUFICIENTE: (saldo, requeridos) => `Puntos insuficientes: tiene ${saldo} y se necesitan ${requeridos}`,
    CANJE_REALIZADO: 'Canje realizado correctamente',
    REPORTE: 'Reporte del programa de puntos generado correctamente.',
    MIS_PUNTOS: 'Sus puntos y recompensas.',
    POR_VENTA: (comprobante) => `Compra ${comprobante}`,
    POR_INGRESO: (noche) => `Ingreso de la noche ${noche}`,
    POR_CANJE: (recompensa) => `Canje: ${recompensa}`,
    REVERSION: (comprobante) => `Anulacion de la venta ${comprobante}`,
    REVERSION_PARCIAL: (comprobante, revertidos, otorgados) => `Anulacion de la venta ${comprobante}: se revierten ${revertidos} de ${otorgados} puntos (el resto ya se habia canjeado)`
  }),

  TEMATICA: Object.freeze({
    REGISTRADA: 'Tematica registrada correctamente',
    DUPLICADA: 'Ya existe una tematica con ese nombre',
    NO_EXISTE: (id) => `No existe una tematica con id ${id}.`
  }),

  SISTEMA: Object.freeze({
    RUTA_NO_ENCONTRADA: (metodo, ruta) => `La ruta ${metodo} ${ruta} no existe en esta API.`,
    ERROR_INTERNO: 'Ocurrio un error inesperado en el servidor.',
    JSON_MAL_FORMADO: 'El cuerpo de la peticion no es un JSON valido.',
    VARIABLE_ENTORNO_FALTANTE: (nombre) =>
      `Falta la variable de entorno "${nombre}". Revise su archivo .env`
  })
});

module.exports = MENSAJES;
