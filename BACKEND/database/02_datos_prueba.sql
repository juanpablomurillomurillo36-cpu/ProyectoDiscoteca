-- =====================================================================
-- 02_datos_prueba.sql - Datos semilla (constitucion, Principio VI)
-- Se ejecuta despues de 01_schema.sql con:  npm run db:reset
--
-- Usuarios semilla (todos con la clave: Discoteca2026*)
--   admin@discoteca.local       Administrador
--   admin2@discoteca.local      Administrador (recibe las notificaciones de FR-012)
--   empleado@discoteca.local    Empleado
--   cliente@discoteca.local     Cliente
--   portero@discoteca.local     Personal de ingreso
--   supervisor@discoteca.local  Supervisor
-- =====================================================================

SET @ahora = NOW();
SET @clave = '$2b$10$iWbFsdkg.zvy4kigBwQ//.RXrXIDjz4OeycesLH4xD4MfNkvwMmje';

-- ---------------------------------------------------------------------
-- Catalogo de permisos (modulo.accion). "puntos.canjear" se omite a
-- proposito: lo registra el escenario 1 de HU-06.
-- ---------------------------------------------------------------------
INSERT INTO permisos (nombre_permiso, descripcion, estado, modulo, fecha_creacion) VALUES
  ('roles.crear',             'Registrar roles',                         'activo', 'roles',     @ahora),
  ('roles.ver',               'Consultar y listar roles',                'activo', 'roles',     @ahora),
  ('roles.editar',            'Actualizar nombre y descripcion de roles','activo', 'roles',     @ahora),
  ('roles.cambiar_estado',    'Activar o inactivar roles',               'activo', 'roles',     @ahora),
  ('roles.asignar_permisos',  'Asociar permisos a un rol',               'activo', 'roles',     @ahora),
  ('permisos.crear',          'Registrar permisos',                      'activo', 'permisos',  @ahora),
  ('permisos.ver',            'Consultar permisos',                      'activo', 'permisos',  @ahora),
  ('permisos.cambiar_estado', 'Activar o inactivar permisos',            'activo', 'permisos',  @ahora),
  ('permisos.editar',         'Modificar los permisos creados (paquetes de acciones)', 'activo', 'permisos', @ahora),
  ('usuarios.crear',          'Registrar usuarios',                      'activo', 'usuarios',  @ahora),
  ('usuarios.ver',            'Consultar usuarios',                      'activo', 'usuarios',  @ahora),
  ('usuarios.editar',         'Actualizar usuarios',                     'activo', 'usuarios',  @ahora),
  -- [002-gestion-usuarios]
  ('usuarios.cambiar_estado', 'Activar o inactivar usuarios',            'activo', 'usuarios',  @ahora),
  ('usuarios.reporte',        'Generar el reporte de usuarios',          'activo', 'usuarios',  @ahora),
  -- [003-gestion-acceso]
  ('accesos.ver',             'Consultar la bitacora de accesos',        'activo', 'accesos',   @ahora),
  -- [004-proveedores]
  ('proveedores.crear',          'Registrar proveedores y sus documentos', 'activo', 'proveedores', @ahora),
  ('proveedores.ver',            'Consultar proveedores',                  'activo', 'proveedores', @ahora),
  ('proveedores.editar',         'Actualizar proveedores',                 'activo', 'proveedores', @ahora),
  ('proveedores.cambiar_estado', 'Cambiar el estado de proveedores',       'activo', 'proveedores', @ahora),
  ('proveedores.reporte',        'Generar el reporte de proveedores',      'activo', 'proveedores', @ahora),
  -- [005-productos-existencias]
  ('productos.crear',            'Registrar productos',                    'activo', 'productos', @ahora),
  ('productos.editar',           'Actualizar productos',                   'activo', 'productos', @ahora),
  ('productos.existencias',      'Registrar existencias iniciales y ajustes', 'activo', 'productos', @ahora),
  ('productos.limites',          'Definir stock minimo y maximo',          'activo', 'productos', @ahora),
  ('productos.cambiar_estado',   'Cambiar el estado de productos',         'activo', 'productos', @ahora),
  ('productos.reporte',          'Generar el reporte de inventario',       'activo', 'productos', @ahora),
  ('alertas_stock.configurar',   'Configurar las alertas de stock minimo', 'activo', 'alertas_stock', @ahora),
  -- [006-compras]
  ('compras.crear',              'Registrar compras y adjuntos',           'activo', 'compras', @ahora),
  ('compras.ver',                'Consultar compras',                      'activo', 'compras', @ahora),
  ('compras.editar',             'Actualizar compras',                     'activo', 'compras', @ahora),
  ('compras.cambiar_estado',     'Cambiar el estado de compras',           'activo', 'compras', @ahora),
  ('compras.reporte',            'Generar el reporte de compras',          'activo', 'compras', @ahora),
  -- [007-clientes]
  ('categorias_clientes.crear',  'Registrar categorias de clientes',       'activo', 'categorias_clientes', @ahora),
  ('categorias_clientes.ver',    'Consultar categorias de clientes',       'activo', 'categorias_clientes', @ahora),
  ('categorias_clientes.editar', 'Actualizar categorias de clientes',      'activo', 'categorias_clientes', @ahora),
  ('categorias_clientes.cambiar_estado', 'Cambiar el estado de categorias de clientes', 'activo', 'categorias_clientes', @ahora),
  ('clientes.editar',            'Actualizar clientes',                    'activo', 'clientes', @ahora),
  ('clientes.cambiar_estado',    'Cambiar el estado de clientes',          'activo', 'clientes', @ahora),
  ('clientes.reporte',           'Generar el reporte de clientes',         'activo', 'clientes', @ahora),
  ('clientes.perfil',            'Consultar y editar el propio perfil de cliente', 'activo', 'clientes', @ahora),
  -- [008-clientes-vip]
  ('clientes_vip.crear',         'Registrar clientes VIP y sus adjuntos',  'activo', 'clientes_vip', @ahora),
  ('clientes_vip.ver',           'Consultar clientes VIP y niveles',       'activo', 'clientes_vip', @ahora),
  ('clientes_vip.editar',        'Actualizar clientes VIP',                'activo', 'clientes_vip', @ahora),
  ('clientes_vip.cambiar_estado','Cambiar el estado VIP',                  'activo', 'clientes_vip', @ahora),
  ('clientes_vip.reporte',       'Generar el reporte de clientes VIP',     'activo', 'clientes_vip', @ahora),
  ('niveles_vip.gestionar',      'Configurar niveles y beneficios VIP',    'activo', 'niveles_vip', @ahora),
  -- [009-control-entradas] (ingresos.registrar e ingresos.ver ya existen)
  ('qr.gestionar',               'Generar, desactivar y listar codigos QR', 'activo', 'qr', @ahora),
  ('ingresos.reporte',           'Generar el reporte de afluencia',        'activo', 'ingresos', @ahora),
  ('aforo.configurar',           'Configurar el aforo maximo y la alerta', 'activo', 'aforo', @ahora),
  -- [010-servicios]
  ('servicios.crear',            'Registrar servicios',                    'activo', 'servicios', @ahora),
  ('servicios.ver',              'Consultar servicios',                    'activo', 'servicios', @ahora),
  ('servicios.editar',           'Actualizar servicios',                   'activo', 'servicios', @ahora),
  ('servicios.cambiar_estado',   'Cambiar el estado de servicios',         'activo', 'servicios', @ahora),
  ('servicios.reporte',          'Generar el reporte de servicios',        'activo', 'servicios', @ahora),
  -- [011-empleados] (solo Administrador)
  ('categorias_empleados.crear', 'Registrar categorias de empleado',       'activo', 'categorias_empleados', @ahora),
  ('categorias_empleados.ver',   'Consultar categorias de empleado',       'activo', 'categorias_empleados', @ahora),
  ('categorias_empleados.editar','Actualizar categorias de empleado',      'activo', 'categorias_empleados', @ahora),
  ('categorias_empleados.cambiar_estado', 'Cambiar el estado de categorias de empleado', 'activo', 'categorias_empleados', @ahora),
  ('empleados.crear',            'Registrar empleados',                    'activo', 'empleados', @ahora),
  ('empleados.ver',              'Consultar empleados',                    'activo', 'empleados', @ahora),
  ('empleados.editar',           'Actualizar empleados',                   'activo', 'empleados', @ahora),
  ('empleados.cambiar_estado',   'Cambiar el estado de empleados',         'activo', 'empleados', @ahora),
  ('empleados.reporte',          'Generar el reporte de empleados',        'activo', 'empleados', @ahora),
  -- [012-agenda-empleados]
  ('agenda_empleados.ver',       'Consultar la agenda de empleados',       'activo', 'agenda_empleados', @ahora),
  ('agenda_empleados.programar', 'Programar y editar actividades de agenda', 'activo', 'agenda_empleados', @ahora),
  ('agenda_empleados.todas',     'Gestionar la agenda de todos los empleados', 'activo', 'agenda_empleados', @ahora),
  ('agenda_empleados.reporte',   'Generar el reporte de agenda de empleados', 'activo', 'agenda_empleados', @ahora),
  -- [013-reservas] (reservas.crear y reservas.ver ya existen)
  ('espacios.gestionar',         'Registrar y editar mesas y salas VIP',   'activo', 'espacios', @ahora),
  ('espacios.ver',               'Consultar espacios y disponibilidad',    'activo', 'espacios', @ahora),
  ('reservas.editar',            'Actualizar reservas',                    'activo', 'reservas', @ahora),
  ('reservas.cambiar_estado',    'Confirmar, cancelar o cumplir reservas', 'activo', 'reservas', @ahora),
  ('reservas.eliminar',          'Eliminar reservas pendientes o canceladas', 'activo', 'reservas', @ahora),
  ('reservas.reporte',           'Generar el reporte de reservas',         'activo', 'reservas', @ahora),
  ('reservas.propias',           'Reservar y consultar las propias reservas (cliente)', 'activo', 'reservas', @ahora),
  -- [014-eventos]
  ('eventos.crear',              'Registrar eventos y adjuntos',           'activo', 'eventos', @ahora),
  ('eventos.ver',                'Consultar eventos y asistentes',         'activo', 'eventos', @ahora),
  ('eventos.editar',             'Actualizar eventos',                     'activo', 'eventos', @ahora),
  ('eventos.cambiar_estado',     'Cambiar el estado de eventos',           'activo', 'eventos', @ahora),
  ('eventos.reporte',            'Generar el reporte de eventos',          'activo', 'eventos', @ahora),
  ('fichas_tecnicas.crear',      'Registrar fichas tecnicas y tematicas',  'activo', 'fichas_tecnicas', @ahora),
  ('fichas_tecnicas.ver',        'Consultar fichas tecnicas',              'activo', 'fichas_tecnicas', @ahora),
  ('fichas_tecnicas.editar',     'Actualizar fichas tecnicas',             'activo', 'fichas_tecnicas', @ahora),
  ('fichas_tecnicas.cambiar_estado', 'Cambiar el estado de fichas tecnicas', 'activo', 'fichas_tecnicas', @ahora),
  ('fichas_tecnicas.reporte',    'Generar el reporte de fichas tecnicas',  'activo', 'fichas_tecnicas', @ahora),
  -- [015-agenda-eventos]
  ('agenda_eventos.ver',         'Consultar la agenda de eventos',         'activo', 'agenda_eventos', @ahora),
  ('agenda_eventos.programar',   'Programar y editar actividades de eventos', 'activo', 'agenda_eventos', @ahora),
  ('agenda_eventos.asignar',     'Asignar empleados y servicios a actividades', 'activo', 'agenda_eventos', @ahora),
  ('agenda_eventos.reporte',     'Generar el reporte de agenda de eventos', 'activo', 'agenda_eventos', @ahora),
  -- 2026-12-05: sin este permiso el empleado solo ve, reporta y modifica las actividades en las que esta asignado
  ('agenda_eventos.todas',       'Ver y gestionar la agenda de eventos de todos', 'activo', 'agenda_eventos', @ahora),
  ('recordatorios.configurar',   'Configurar recordatorios de eventos',    'activo', 'recordatorios', @ahora),
  ('eventos.propios',            'Solicitar y seguir fiestas privadas (cliente)', 'activo', 'eventos', @ahora),
  -- [016-pedidos] (pedidos.crear y pedidos.ver ya existen)
  ('pedidos.editar',             'Actualizar pedidos y asociar clientes',  'activo', 'pedidos', @ahora),
  ('pedidos.cambiar_estado',     'Cambiar el estado de pedidos',           'activo', 'pedidos', @ahora),
  ('pedidos.reporte',            'Generar el reporte de pedidos',          'activo', 'pedidos', @ahora),
  ('pedidos.propios',            'Hacer y consultar pre-pedidos (cliente)', 'activo', 'pedidos', @ahora),
  -- [017-ventas] (ventas.crear y ventas.ver ya existen)
  ('ventas.cambiar_estado',      'Marcar pagadas o anular ventas (anular: Administrador)', 'activo', 'ventas', @ahora),
  ('ventas.reporte',             'Generar el reporte de ventas',           'activo', 'ventas', @ahora),
  -- [018-notificaciones]
  ('notificaciones.campanas',    'Programar campanas de promociones',      'activo', 'notificaciones', @ahora),
  ('notificaciones.eventos',     'Notificar eventos especiales',           'activo', 'notificaciones', @ahora),
  ('notificaciones.plantillas',  'Gestionar plantillas de mensaje',        'activo', 'notificaciones', @ahora),
  ('notificaciones.listas',      'Gestionar listas de destinatarios',      'activo', 'notificaciones', @ahora),
  ('notificaciones.metricas',    'Monitorear los envios',                  'activo', 'notificaciones', @ahora),
  ('notificaciones.cumpleanos',  'Configurar la felicitacion de cumpleanos', 'activo', 'notificaciones', @ahora),
  ('telegram.vincular_clientes', 'Generar el enlace de Telegram de clientes sin cuenta', 'activo', 'telegram', @ahora),
  -- [022-administracion-telegram]
  ('telegram.administrar',       'Administrar el bot de Telegram (perfil, comandos, polling, vinculos)', 'activo', 'telegram', @ahora),
  -- [019-programa-puntos] (modulo programa_puntos: "puntos.canjear" lo crea la prueba HU-06 de la 001)
  ('programa_puntos.reglas',      'Configurar las reglas de acumulacion de puntos', 'activo', 'programa_puntos', @ahora),
  ('programa_puntos.recompensas', 'Configurar las recompensas',               'activo', 'programa_puntos', @ahora),
  ('programa_puntos.consultar',   'Consultar el saldo de puntos de clientes', 'activo', 'programa_puntos', @ahora),
  ('programa_puntos.canjes',     'Redimir puntos de clientes por recompensas',               'activo', 'programa_puntos', @ahora),
  ('programa_puntos.reporte',     'Generar el reporte del programa de puntos', 'activo', 'programa_puntos', @ahora),
  -- [020-desempeno] (reportes.ver sigue inactivo: lo reemplaza indicadores.ver)
  ('indicadores.ver',             'Consultar los indicadores de desempeno',  'activo', 'indicadores', @ahora),
  ('clientes.crear',          'Registrar clientes',                      'activo', 'clientes',  @ahora),
  ('clientes.ver',            'Consultar clientes',                      'activo', 'clientes',  @ahora),
  ('productos.ver',           'Consultar productos y existencias',       'activo', 'productos', @ahora),
  ('pedidos.crear',           'Registrar pedidos',                       'activo', 'pedidos',   @ahora),
  ('pedidos.ver',             'Consultar pedidos',                       'activo', 'pedidos',   @ahora),
  ('ventas.crear',            'Registrar ventas',                        'activo', 'ventas',    @ahora),
  ('ventas.ver',              'Consultar ventas',                        'activo', 'ventas',    @ahora),
  ('ingresos.registrar',      'Registrar el ingreso de clientes',        'activo', 'ingresos',  @ahora),
  ('ingresos.ver',            'Consultar ingresos',                      'activo', 'ingresos',  @ahora),
  ('reservas.crear',          'Registrar reservas',                      'activo', 'reservas',  @ahora),
  ('reservas.ver',            'Consultar reservas',                      'activo', 'reservas',  @ahora),
  ('reportes.ver',            'Consultar reportes de desempeno',         'inactivo','reportes', @ahora);

-- ---------------------------------------------------------------------
-- Roles: 3 base (RN-01) + 2 operativos
-- ---------------------------------------------------------------------
INSERT INTO roles (id_rol, nombre_rol, descripcion, estado, fecha_creacion, es_base) VALUES
  (1, 'Administrador',       'Acceso total a la configuracion del sistema', 'activo', @ahora, 1),
  (2, 'Empleado',            'Personal de la discoteca',                    'activo', @ahora, 1),
  (3, 'Cliente',             'Clientes registrados',                        'activo', @ahora, 1),
  (4, 'Personal de ingreso', 'Control de la puerta de acceso',              'activo', @ahora, 0),
  (5, 'Supervisor',          'Supervision de la operacion nocturna',        'activo', @ahora, 0);

-- Administrador: todos los permisos activos
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 1, id_permiso FROM permisos WHERE estado = 'activo';

-- Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos
  WHERE nombre_permiso IN ('pedidos.crear', 'pedidos.ver', 'ventas.ver', 'clientes.ver', 'productos.ver');

-- [004-proveedores] HU-20..24: Administrador o Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos
  WHERE nombre_permiso IN ('proveedores.crear', 'proveedores.ver', 'proveedores.editar', 'proveedores.cambiar_estado', 'proveedores.reporte');

-- [005-productos-existencias] HU-26..HU-31: Administrador o Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos
  WHERE nombre_permiso IN ('productos.existencias', 'productos.limites', 'productos.cambiar_estado', 'productos.reporte');

-- [006-compras] HU-33..HU-37: Administrador o Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE modulo = 'compras';

-- [007-clientes] HU-38..HU-46: Administrador o Empleado; HU-48: el Cliente gestiona su perfil
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos
  WHERE modulo = 'categorias_clientes'
     OR nombre_permiso IN ('clientes.crear', 'clientes.editar', 'clientes.cambiar_estado', 'clientes.reporte');
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 3, id_permiso FROM permisos WHERE nombre_permiso = 'clientes.perfil';
-- [008-clientes-vip] HU-49..HU-53: Administrador o Empleado; HU-54 (niveles): solo Administrador
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE modulo = 'clientes_vip';
-- [009-control-entradas] HU-55..HU-61: Administrador o Empleado. El rol "Personal de ingreso"
-- recibe ingresos.registrar e ingresos.ver con HU-09 de la spec 001 (por eso no se siembran aqui).
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('ingresos.registrar', 'ingresos.ver', 'qr.gestionar', 'ingresos.reporte');
-- [010-servicios] HU-62..HU-66: Administrador o Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE modulo = 'servicios';
-- [012-agenda-empleados] RN-20: el Empleado gestiona solo su agenda (sin agenda_empleados.todas)
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('agenda_empleados.ver', 'agenda_empleados.programar', 'agenda_empleados.reporte');
-- [013-reservas] HU-82..HU-87: Administrador o Empleado; HU-81 (espacios): Administrador
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos
  WHERE nombre_permiso IN ('espacios.ver', 'reservas.crear', 'reservas.ver', 'reservas.editar', 'reservas.cambiar_estado', 'reservas.eliminar', 'reservas.reporte');
-- [014-eventos] HU-89..HU-98: Administrador o Empleado
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE modulo IN ('eventos', 'fichas_tecnicas') AND nombre_permiso <> 'eventos.propios';
-- [015-agenda-eventos] Empleado: ver, programar y reporte (asignar y recordatorios: Administrador). Cliente: eventos.propios
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('agenda_eventos.ver', 'agenda_eventos.programar', 'agenda_eventos.reporte');
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 3, id_permiso FROM permisos WHERE nombre_permiso = 'eventos.propios';
DELETE rp FROM rol_permiso rp INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
  WHERE rp.roles_id_rol = 1 AND p.nombre_permiso = 'eventos.propios';
-- [017-ventas] Empleado (cajero): registrar, cambiar estado (sin anular pagadas) y reporte
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('ventas.crear', 'ventas.cambiar_estado', 'ventas.reporte');
-- [016-pedidos] Empleado: editar, estado y reporte (ya tiene crear y ver). Cliente: pre-pedidos propios.
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('pedidos.editar', 'pedidos.cambiar_estado', 'pedidos.reporte');
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 3, id_permiso FROM permisos WHERE nombre_permiso = 'pedidos.propios';
-- Cliente: lee el catálogo de productos y servicios para armar su pre-pedido (HU-117, HU-119)
-- y elegir los servicios de su fiesta privada (HU-110). Solo lectura.
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 3, id_permiso FROM permisos WHERE nombre_permiso IN ('productos.ver', 'servicios.ver');
DELETE rp FROM rol_permiso rp INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
  WHERE rp.roles_id_rol = 1 AND p.nombre_permiso = 'pedidos.propios';
-- [018-notificaciones] Empleado: campanas, listas, cumpleanos y vincular clientes (eventos, plantillas y metricas: Administrador)
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('notificaciones.campanas', 'notificaciones.listas', 'notificaciones.cumpleanos', 'telegram.vincular_clientes');
-- [020-desempeno] HU-140..HU-145: Administrador o Empleado (TBD-11: el dueno usa el rol Administrador)
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso = 'indicadores.ver';
-- [019-programa-puntos] Empleado: consultar saldo y canjear (reglas, recompensas y reporte: Administrador)
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 2, id_permiso FROM permisos WHERE nombre_permiso IN ('programa_puntos.consultar', 'programa_puntos.canjes');
-- El Administrador no tiene "perfil" ni "reservas.propias": no es cliente.
DELETE rp FROM rol_permiso rp INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
  WHERE rp.roles_id_rol = 1 AND p.nombre_permiso = 'reservas.propias';
DELETE rp FROM rol_permiso rp INNER JOIN permisos p ON p.id_permiso = rp.permisos_id_permisos
  WHERE rp.roles_id_rol = 1 AND p.nombre_permiso = 'clientes.perfil';

-- Cliente
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  -- [013-reservas] RNF-PRI-02: el Cliente solo gestiona sus propias reservas (antes: reservas.crear y reservas.ver)
  SELECT 3, id_permiso FROM permisos WHERE nombre_permiso IN ('reservas.propias');

-- Personal de ingreso (HU-09 le asocia ingresos.registrar e ingresos.ver)
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 4, id_permiso FROM permisos WHERE nombre_permiso IN ('clientes.ver');

-- Supervisor: solo consulta
INSERT INTO rol_permiso (roles_id_rol, permisos_id_permisos)
  SELECT 5, id_permiso FROM permisos
  WHERE nombre_permiso IN ('roles.ver', 'permisos.ver', 'pedidos.ver', 'ventas.ver');

-- ---------------------------------------------------------------------
-- Usuarios: al menos uno por rol
-- ---------------------------------------------------------------------
INSERT INTO usuarios (id_rol, nombre_usuario, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                      email, contrasena_hash, telefono, estado, fecha_creacion) VALUES
  (1, 'admin',      'Laura',    NULL,     'Restrepo', 'Gomez',   'admin@discoteca.local',      @clave, '3001234567', 'activo', @ahora),
  (1, 'admin2',     'Andres',   'Felipe', 'Cardona',  NULL,      'admin2@discoteca.local',     @clave, '3007654321', 'activo', @ahora),
  (2, 'empleado',   'Camilo',   NULL,     'Zapata',   'Rios',    'empleado@discoteca.local',   @clave, '3104567890', 'activo', @ahora),
  (3, 'cliente',    'Valentina',NULL,     'Ospina',   'Mejia',   'cliente@discoteca.local',    @clave, '3156789012', 'activo', @ahora),
  (4, 'portero',    'Jhon',     'Jairo',  'Montoya',  NULL,      'portero@discoteca.local',    @clave, '3209876543', 'activo', @ahora),
  (5, 'supervisor', 'Sara',     NULL,     'Arango',   'Velez',   'supervisor@discoteca.local', @clave, '3012223344', 'activo', @ahora);

-- ---------------------------------------------------------------------
-- [004-proveedores] Proveedores semilla
-- ---------------------------------------------------------------------
INSERT INTO proveedores (tipo_documento, nit, nombre, direccion, nombre_contacto, telefono, email, tipo_producto, estado, fecha_creacion) VALUES
  ('NIT', '900123456-1', 'Licores de Antioquia SAS',   'Cra 50 # 12-30, Medellin',  'Paula Henao',    '6044441234', 'ventas@licoresantioquia.local', 'licores',     'activo',     @ahora),
  ('NIT', '900222333-4', 'Distribuidora La Montana',   'Cl 10 # 43-21, Envigado',   'Carlos Mesa',    '6043332211', 'pedidos@lamontana.local',       'cervezas',    'activo',     @ahora),
  ('NIT', '901444555-6', 'Hielo y Bebidas del Valle',  'Cl 30 Sur # 45-10, Itagui', 'Diana Lopez',    '3104445566', 'contacto@hieloyvalle.local',    'hielo',       'activo',     @ahora),
  ('NIT', '800777888-9', 'Snacks Paisas Ltda',         'Av 80 # 33-15, Medellin',   'Jorge Arias',    '3127778899', 'comercial@snackspaisas.local',  'pasabocas',   'suspendido', @ahora),
  ('CC',  '1036654321',  'Mario Rendon (luces y sonido)', 'Cl 37 # 43A-10, Envigado', 'Mario Rendon', '3001112233', 'mario.rendon@correo.local',     'equipos',     'inactivo',   @ahora);

-- ---------------------------------------------------------------------
-- [005-productos-existencias] Productos con su existencia inicial (TBD-10: cada coctel es un producto con stock propio)
-- ---------------------------------------------------------------------
INSERT INTO productos (id_producto, codigo, nombre, descripcion, tipo, unidad, precio_venta, costo_promedio, contiene_alcohol,
                       stock_actual, stock_minimo, stock_maximo, estado, fecha_creacion) VALUES
  (1, 'LIC-001', 'Aguardiente Antioqueno 750 ml', 'Tapa azul',          'licor',              'botella', 120000, 65000, 1, 30, 6, 48,  'activo', @ahora),
  (2, 'CER-001', 'Cerveza Club Colombia 330 ml',  'Dorada',             'cerveza',            'botella',  12000,  4500, 1, 96, 24, 240, 'activo', @ahora),
  (3, 'LIC-002', 'Ron Medellin 8 anos 750 ml',    NULL,                 'licor',              'botella', 160000, 90000, 1, 12, 4, 30,  'activo', @ahora),
  (4, 'COC-001', 'Mojito',                        'Ron, menta y limon', 'coctel',             'vaso',     28000,  9000, 1, 40, 10, 80, 'activo', @ahora),
  (5, 'BSA-001', 'Agua con gas 600 ml',           NULL,                 'bebida_sin_alcohol', 'botella',   6000,  1800, 0, 50, 12, 120, 'activo', @ahora),
  (6, 'SNK-001', 'Papas de limon',                NULL,                 'snack',              'paquete',   5000,  2000, 0, 0, 10, 60,  'agotado', @ahora);

INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, stock_resultante, motivo, fecha_referencia, id_usuario, fecha)
  SELECT id_producto, 'inicial', stock_actual, stock_actual, 'Inventario inicial', CURDATE(), 1, @ahora FROM productos;

INSERT INTO config_alertas_stock (id_config, correos, frecuencia, activa) VALUES
  (1, 'admin@discoteca.local,empleado@discoteca.local', 'inmediata', 1);

-- ---------------------------------------------------------------------
-- [006-compras] Compras semilla (ninguna recibida: no alteran existencias)
-- ---------------------------------------------------------------------
INSERT INTO compras (id_compra, numero, id_proveedor, fecha_compra, descripcion, total, estado, id_usuario, fecha_creacion) VALUES
  (1, 'C-000001', 1, CURDATE() - INTERVAL 10 DAY, 'Licores para el fin de semana',  1950000, 'pendiente', 1, @ahora),
  (2, 'C-000002', 2, CURDATE() - INTERVAL 8 DAY,  'Cerveza nacional',               1080000, 'aprobada',  3, @ahora),
  (3, 'C-000003', 1, CURDATE() - INTERVAL 5 DAY,  'Ron para cocteleria',            1800000, 'pagada',    1, @ahora),
  (4, 'C-000004', 3, CURDATE() - INTERVAL 3 DAY,  'Agua con gas',                    180000, 'anulada',   3, @ahora),
  (5, 'C-000005', 2, CURDATE() - INTERVAL 1 DAY,  'Reposicion de cerveza',           540000, 'pendiente', 3, @ahora);

INSERT INTO detalle_compras (id_compra, id_producto, cantidad, precio_unitario) VALUES
  (1, 1, 30, 65000),
  (2, 2, 240, 4500),
  (3, 3, 20, 90000),
  (4, 5, 100, 1800),
  (5, 2, 120, 4500);

-- ---------------------------------------------------------------------
-- [007-clientes] Categorias, clientes (todos mayores de edad) y su QR activo
-- ---------------------------------------------------------------------
INSERT INTO categoria_cliente (id_categoria_cliente, nombre, descripcion, estado, fecha_creacion) VALUES
  (1, 'General',       'Clientes sin clasificacion especial',     'activo',   @ahora),
  (2, 'Frecuente',     'Visitan la discoteca cada semana',         'activo',   @ahora),
  (3, 'Universitario', 'Estudiantes con promociones de jueves',    'activo',   @ahora),
  (4, 'Empresarial',   'Eventos y celebraciones de empresas',      'activo',   @ahora),
  (5, 'Temporada',     'Turistas de temporada (en revision)',      'inactivo', @ahora);

INSERT INTO clientes (id_cliente, id_categoria_cliente, id_usuario, tipo_documento, documento, primer_nombre, segundo_nombre,
                      primer_apellido, segundo_apellido, fecha_nacimiento, telefono, email, direccion, ciudad, genero,
                      es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion) VALUES
  (1, 2, 4,    'CC', '1037111222', 'Valentina', NULL,    'Ospina',  'Mejia',  '1998-04-12', '3156789012', 'cliente@discoteca.local',   'Cra 43A # 36 Sur-10', 'Envigado', 'femenino',  0, 1, 1, 'activo',   120, @ahora),
  (2, 1, NULL, 'CC', '1036222333', 'Santiago',  'Jose',  'Gomez',   NULL,     '1995-09-30', '3001112222', 'santiago.gomez@correo.local', 'Cl 10 # 40-20',       'Medellin', 'masculino', 0, 1, 0, 'activo',     0, @ahora),
  (3, 3, NULL, 'CC', '1000333444', 'Mariana',   NULL,    'Lopez',   'Rios',   '2004-01-15', '3012223333', 'mariana.lopez@correo.local',  NULL,                  'Envigado', 'femenino',  0, 1, 1, 'activo',    35, @ahora),
  (4, 4, NULL, 'CE', 'E9988776',   'Lucas',     NULL,    'Fernandez', NULL,   '1988-06-01', '3205556666', 'lucas.fernandez@empresa.local', 'Av El Poblado # 5-5', 'Medellin', NULL,       0, 1, 0, 'activo',     0, @ahora),
  (5, 1, NULL, 'CC', '1037444555', 'Daniela',   NULL,    'Restrepo', NULL,    '1999-12-24', NULL,         NULL,                           NULL,                  NULL,       NULL,        0, 1, 0, 'inactivo',   0, @ahora);

INSERT INTO codigos_qr (id_cliente, token, estado, generado_en) VALUES
  (1, 'a1b2c3d4e5f60718293a4b5c6d7e8f90', 'activo', @ahora),
  (2, 'b2c3d4e5f60718293a4b5c6d7e8f90a1', 'activo', @ahora),
  (3, 'c3d4e5f60718293a4b5c6d7e8f90a1b2', 'activo', @ahora),
  (4, 'd4e5f60718293a4b5c6d7e8f90a1b2c3', 'activo', @ahora),
  (5, 'e5f60718293a4b5c6d7e8f90a1b2c3d4', 'activo', @ahora);

-- ---------------------------------------------------------------------
-- [008-clientes-vip] Niveles (TBD-05: configurables, asignacion manual) y condiciones VIP
-- ---------------------------------------------------------------------
INSERT INTO niveles_vip (id_nivel, nombre, descuento_reservas, descuento_consumo, multiplicador_puntos, acceso_prioritario, beneficios, estado, fecha_creacion) VALUES
  (1, 'Plata',    5,  0, 1.20, 0, 'Bebida de bienvenida',                                   'activo',   @ahora),
  (2, 'Oro',      10, 5, 1.50, 1, 'Acceso prioritario y mesa preferencial',                 'activo',   @ahora),
  (3, 'Platino',  15, 10, 2.00, 1, 'Acceso prioritario, mesa preferencial y botella de cortesia', 'activo', @ahora),
  (4, 'Diamante', 20, 15, 3.00, 1, 'Zona VIP exclusiva y anfitrion personal',               'activo',   @ahora),
  (5, 'Fundador', 25, 20, 3.00, 1, 'Nivel historico en revision',                           'inactivo', @ahora);

INSERT INTO clientes (id_cliente, id_categoria_cliente, id_usuario, tipo_documento, documento, primer_nombre, segundo_nombre,
                      primer_apellido, segundo_apellido, fecha_nacimiento, telefono, email, direccion, ciudad, genero,
                      es_vip, acepta_datos, acepta_promociones, estado, puntos_acumulados, fecha_creacion) VALUES
  (6, 4, NULL, 'CC', '71555666',   'Ricardo', NULL, 'Mejia',   'Toro',  '1980-02-20', '3006667777', 'ricardo.mejia@empresa.local', NULL, 'Medellin', NULL, 1, 1, 1, 'activo', 900, @ahora),
  (7, 2, NULL, 'CC', '43777888',   'Paola',   NULL, 'Arango',  NULL,    '1985-11-11', '3017778888', 'paola.arango@correo.local',   NULL, 'Envigado', NULL, 1, 1, 1, 'activo', 450, @ahora),
  (8, 2, NULL, 'CC', '1017999000', 'Felipe',  NULL, 'Cano',    NULL,    '1992-08-08', '3028889999', 'felipe.cano@correo.local',    NULL, 'Sabaneta', NULL, 0, 1, 0, 'activo', 60,  @ahora);

UPDATE clientes SET es_vip = 1 WHERE id_cliente IN (3, 4, 6, 7);

INSERT INTO clientes_vip (id_cliente, id_nivel, fecha_inicio, fecha_fin, estado, motivo_estado, observaciones, fecha_creacion) VALUES
  (3, 2, CURDATE() - INTERVAL 60 DAY, NULL, 'activo',   NULL, 'Cliente frecuente de jueves', @ahora),
  (4, 3, CURDATE() - INTERVAL 30 DAY, NULL, 'activo',   NULL, 'Gerente de empresa aliada',   @ahora),
  (6, 4, CURDATE() - INTERVAL 90 DAY, NULL, 'activo',   NULL, 'Organiza eventos corporativos', @ahora),
  (7, 2, CURDATE() - INTERVAL 20 DAY, CURDATE() + INTERVAL 30 DAY, 'activo', NULL, 'Promocion de temporada', @ahora),
  (8, 1, CURDATE() - INTERVAL 120 DAY, CURDATE() - INTERVAL 10 DAY, 'inactivo', 'Vencimiento', NULL, @ahora);

INSERT INTO codigos_qr (id_cliente, token, estado, generado_en) VALUES
  (6, 'f60718293a4b5c6d7e8f90a1b2c3d4e5', 'activo', @ahora),
  (7, '0718293a4b5c6d7e8f90a1b2c3d4e5f6', 'activo', @ahora),
  (8, '18293a4b5c6d7e8f90a1b2c3d4e5f607', 'activo', @ahora);

-- ---------------------------------------------------------------------
-- [009-control-entradas] Aforo (TBD-04: 300 con alerta al 90 %) e ingresos de noches anteriores
-- (sin salida: no bloquean la noche nueva)
-- ---------------------------------------------------------------------
INSERT INTO config_aforo (id_config, aforo_maximo, umbral_alerta) VALUES (1, 300, 90);

INSERT INTO ingresos (id_cliente, fecha, hora, noche_operacion, puerta_acceso, tipo_dispositivo, validado_por, estado, tipo, metodo, prioritario) VALUES
  (1, CURDATE() - INTERVAL 6 DAY, '22:15:00', CURDATE() - INTERVAL 6 DAY, 'Principal', 'movil', 3, 'valido', 'entrada', 'qr',     0),
  (3, CURDATE() - INTERVAL 6 DAY, '23:40:00', CURDATE() - INTERVAL 6 DAY, 'Principal', 'movil', 3, 'valido', 'entrada', 'qr',     1),
  (4, CURDATE() - INTERVAL 5 DAY, '00:30:00', CURDATE() - INTERVAL 6 DAY, 'VIP',       'movil', 3, 'valido', 'entrada', 'qr',     1),
  (2, CURDATE() - INTERVAL 2 DAY, '21:05:00', CURDATE() - INTERVAL 2 DAY, 'Principal', 'tableta', 3, 'valido', 'entrada', 'manual', 0),
  (1, CURDATE() - INTERVAL 3 DAY, '22:50:00', CURDATE() - INTERVAL 3 DAY, 'Principal', 'movil', 3, 'valido', 'entrada', 'qr',     0);

-- ---------------------------------------------------------------------
-- [010-servicios] Servicios
-- ---------------------------------------------------------------------
INSERT INTO servicios (id_servicio, nombre, descripcion, categoria, precio, imagen_url, estado, fecha_creacion) VALUES
  (1, 'Mesa estandar',          'Mesa para 4 personas en pista',            'alquiler_espacio',   150000, NULL, 'activo',   @ahora),
  (2, 'Zona VIP',               'Palco VIP para 10 personas con mesero',     'alquiler_espacio',   600000, 'https://archivos.discoteca.local/servicios/zona-vip.jpg', 'activo', @ahora),
  (3, 'DJ residente',           'Set de 4 horas',                           'servicio_adicional', 500000, NULL, 'activo',   @ahora),
  (4, 'Decoracion tematica',    'Globos, luces y ambientacion del evento',  'servicio_adicional', 350000, NULL, 'activo',   @ahora),
  (5, 'Fotografo',              'Cobertura fotografica de 3 horas',         'servicio_adicional', 400000, NULL, 'activo',   @ahora),
  (6, 'Karaoke',                'Equipo de karaoke (en mantenimiento)',     'servicio_adicional', 200000, NULL, 'inactivo', @ahora);

-- ---------------------------------------------------------------------
-- [011-empleados] Categorias y empleados (los de usuarios 3 y 5 quedan vinculados)
-- ---------------------------------------------------------------------
INSERT INTO categoria_empleado (id_categoria_empleado, nombre, descripcion, estado, fecha_creacion) VALUES
  (1, 'DJ',             'Musica y animacion',                 'activo',   @ahora),
  (2, 'Mesero',         'Atencion de mesas y zona VIP',       'activo',   @ahora),
  (3, 'Ingreso',        'Control de la puerta',               'activo',   @ahora),
  (4, 'Administrativo', 'Caja, compras y administracion',     'activo',   @ahora),
  (5, 'Seguridad',      'Personal de seguridad (tercerizado)','inactivo', @ahora);

INSERT INTO empleados (id_empleado, id_categoria_empleado, id_usuario, tipo_documento, documento, primer_nombre, segundo_nombre, primer_apellido,
                       segundo_apellido, fecha_nacimiento, telefono, email, direccion, fecha_ingreso, acepta_datos, estado, fecha_creacion) VALUES
  (1, 2, 3,    'CC', '1036555111', 'Camilo',  NULL,    'Zapata', 'Rios', '1997-03-03', '3104567890', 'empleado@discoteca.local', 'Cl 40 Sur # 38-10', '2024-02-01', 1, 'activo', @ahora),
  (2, 3, 5,    'CC', '1036555222', 'Jhon',    'Jairo', 'Montoya', NULL,  '1990-07-14', '3209876543', 'portero@discoteca.local',  NULL,                '2023-06-15', 1, 'activo', @ahora),
  (3, 1, NULL, 'CC', '1036555333', 'Daniel',  NULL,    'Correa', NULL,   '1994-10-10', '3115556677', 'dj.daniel@correo.local',   NULL,                '2022-01-10', 1, 'activo', @ahora),
  (4, 1, NULL, 'CC', '1036555444', 'Natalia', NULL,    'Rojas',  NULL,   '1996-12-01', '3126667788', 'dj.natalia@correo.local',  NULL,                '2025-03-20', 1, 'activo', @ahora),
  (5, 2, NULL, 'CE', 'E5544332',   'Maria',   NULL,    'Silva',  NULL,   '1999-05-25', '3137778899', NULL,                       NULL,                '2025-08-01', 1, 'inactivo', @ahora);

-- ---------------------------------------------------------------------
-- [012-agenda-empleados] Turnos (el de 22:00 a 03:00 cruza la medianoche)
-- ---------------------------------------------------------------------
INSERT INTO agenda_empleado (id_empleados, id_servicios, fecha, hora_inicio, hora_fin, estado, titulo, descripcion, fecha_creacion) VALUES
  (3, 3, CURDATE() + INTERVAL 7 DAY, '22:00:00', '03:00:00', 'programada', 'Set de la noche',     'DJ residente viernes',     @ahora),
  (4, 3, CURDATE() + INTERVAL 8 DAY, '22:00:00', '02:00:00', 'programada', 'Set del sabado',      'Apertura y cierre',        @ahora),
  (1, 2, CURDATE() + INTERVAL 7 DAY, '21:00:00', '03:30:00', 'programada', 'Atencion zona VIP',   'Mesero asignado a la VIP', @ahora),
  (2, NULL, CURDATE() + INTERVAL 7 DAY, '20:30:00', '04:00:00', 'programada', 'Puerta principal', 'Control de ingreso',       @ahora),
  (3, 3, CURDATE() - INTERVAL 7 DAY, '22:00:00', '03:00:00', 'completada', 'Set de la noche',     'Noche anterior',           @ahora);

-- ---------------------------------------------------------------------
-- [013-reservas] Espacios y reservas (el codigo se guarda en codigo_qr)
-- ---------------------------------------------------------------------
INSERT INTO espacios (id_espacio, nombre, tipo, zona, capacidad, consumo_minimo, precio_reserva, estado, fecha_creacion) VALUES
  (1, 'Mesa 1',      'mesa',     'Pista',         4,  300000,  50000, 'activo',   @ahora),
  (2, 'Mesa 2',      'mesa',     'Pista',         6,  450000,  70000, 'activo',   @ahora),
  (3, 'Mesa 3',      'mesa',     'Terraza',       4,  300000,  50000, 'activo',   @ahora),
  (4, 'Sala VIP 1',  'sala_vip', 'Segundo piso', 12, 1200000, 200000, 'activo',   @ahora),
  (5, 'Sala VIP 2',  'sala_vip', 'Segundo piso', 10, 1000000, 180000, 'activo',   @ahora),
  (6, 'Mesa 4',      'mesa',     'Terraza',       4,  300000,  50000, 'inactivo', @ahora);

INSERT INTO reservas (id_reserva, codigo_qr, id_cliente, id_espacio, tipo_espacio, fecha, hora, hora_fin, numero_personas, descuento,
                      estado, origen, observaciones, id_usuario, fecha_creacion) VALUES
  (1, 'R-SEED0001', 1, 1, 'mesa', CURDATE() + INTERVAL 10 DAY, '22:00:00', '02:00:00', 4,     0, 'pendiente',  'cliente', 'Cumpleanos',        NULL, @ahora),
  (2, 'R-SEED0002', 4, 4, 'vip',  CURDATE() + INTERVAL 10 DAY, '22:00:00', '03:00:00', 10, 127500, 'confirmada', 'interno', 'Cliente Platino',   3,    @ahora),
  (3, 'R-SEED0003', 3, 2, 'mesa', CURDATE() + INTERVAL 12 DAY, '21:00:00', '01:00:00', 5,     0, 'cancelada',  'interno', NULL,                3,    @ahora),
  (4, 'R-SEED0004', 6, 5, 'vip',  CURDATE() - INTERVAL 6 DAY,  '22:00:00', '03:00:00', 8,  80000, 'cumplida',   'interno', 'Evento corporativo', 1,   @ahora),
  (5, 'R-SEED0005', 2, 3, 'mesa', CURDATE() + INTERVAL 11 DAY, '23:00:00', '03:00:00', 3,     0, 'pendiente',  'interno', NULL,                3,    @ahora);

INSERT INTO detalle_reserva (id_reserva, id_servicio, cantidad, precio_unitario, descuento) VALUES
  (2, 3, 1, 500000, 15),
  (2, 4, 1, 350000, 15),
  (4, 4, 1, 400000, 20);

-- ---------------------------------------------------------------------
-- [014-eventos] Tematicas, eventos y fichas tecnicas
-- ---------------------------------------------------------------------
INSERT INTO tematicas (id_tematica, nombre, estado, fecha_creacion) VALUES
  (1, 'Retro',       'activo', @ahora),
  (2, 'Reggaeton',   'activo', @ahora),
  (3, 'Electronica', 'activo', @ahora),
  (4, 'Salsa',       'activo', @ahora),
  (5, 'Halloween',   'activo', @ahora);

INSERT INTO evento (id_evento, codigo, nombre, tipo, descripcion, ubicacion, tematica, fecha, hora_inicio, fecha_fin, hora_fin, capacidad_maxima,
                    id_cliente, estado, fecha_creacion) VALUES
  (1, 'E-SEED0001', 'Noche Reggaeton',        'tematico',       'Lo mejor del genero urbano',  'Pista principal', 'Reggaeton',   CURDATE() + INTERVAL 14 DAY, '21:00:00', CURDATE() + INTERVAL 15 DAY, '03:00:00', 280, NULL, 'programado', @ahora),
  (2, 'E-SEED0002', 'Aniversario Empresa XYZ', 'fiesta_privada', 'Celebracion corporativa',     'Sala VIP 1',      'Electronica', CURDATE() + INTERVAL 20 DAY, '20:00:00', CURDATE() + INTERVAL 21 DAY, '02:00:00', 60,  6,    'programado', @ahora),
  (3, 'E-SEED0003', 'Salsa al parque',        'tematico',       'Orquesta en vivo',            'Terraza',         'Salsa',       CURDATE() - INTERVAL 15 DAY, '21:00:00', CURDATE() - INTERVAL 14 DAY, '02:00:00', 200, NULL, 'finalizado', @ahora),
  (4, 'E-SEED0004', 'Halloween Party',        'tematico',       'Concurso de disfraces',       'Pista principal', 'Halloween',   CURDATE() + INTERVAL 25 DAY, '21:00:00', CURDATE() + INTERVAL 26 DAY, '04:00:00', 300, NULL, 'programado', @ahora),
  (5, 'E-SEED0005', 'Cumpleanos de Paola',    'fiesta_privada', 'Solicitud por confirmar',     'Sala VIP 2',      NULL,          CURDATE() + INTERVAL 30 DAY, '21:00:00', CURDATE() + INTERVAL 31 DAY, '02:00:00', 30,  7,    'solicitado', @ahora);

INSERT INTO ficha_tecnica (id_ficha_tecnica, id_evento, id_tematica, tematica, franja_inicio, franja_fin, franja_horaria, cantidad_invitados, observaciones, estado, fecha_creacion) VALUES
  (1, 1, 2, 'Reggaeton', TIMESTAMP(CURDATE() + INTERVAL 14 DAY, '21:00:00'), TIMESTAMP(CURDATE() + INTERVAL 15 DAY, '03:00:00'), '21:00 - 03:00', 250, NULL,             'en_proceso', @ahora),
  (2, 3, 4, 'Salsa',     TIMESTAMP(CURDATE() - INTERVAL 15 DAY, '21:00:00'), TIMESTAMP(CURDATE() - INTERVAL 14 DAY, '02:00:00'), '21:00 - 02:00', 180, 'Orquesta de 12', 'completado', @ahora),
  (3, 4, 5, 'Halloween', TIMESTAMP(CURDATE() + INTERVAL 25 DAY, '22:00:00'), TIMESTAMP(CURDATE() + INTERVAL 26 DAY, '03:00:00'), '22:00 - 03:00', 290, NULL,             'pendiente',  @ahora);

INSERT INTO ficha_servicio (id_ficha_tecnica, id_servicio, cantidad_requerida, registrado) VALUES
  (1, 3, 1, 1),
  (1, 4, 1, 0),
  (2, 3, 1, 1),
  (2, 5, 1, 1),
  (3, 4, 2, 0);

-- ---------------------------------------------------------------------
-- [015-agenda-eventos] Recordatorios por tipo, actividades y servicios pedidos de fiestas privadas
-- ---------------------------------------------------------------------
INSERT INTO config_recordatorios (tipo, horas_antelacion, plantilla) VALUES
  ('reunion',      48, 'Recordatorio: {{titulo}} el {{fecha}} a las {{hora}} en {{ubicacion}}. {{descripcion}}'),
  ('montaje',      24, 'Recordatorio: {{titulo}} el {{fecha}} a las {{hora}} en {{ubicacion}}. {{descripcion}}'),
  ('plazo',        24, 'Recordatorio de plazo: {{titulo}} vence el {{fecha}} a las {{hora}}. {{descripcion}}'),
  ('presentacion', 24, 'Recordatorio: {{titulo}} el {{fecha}} a las {{hora}} en {{ubicacion}}. {{descripcion}}'),
  ('otro',         24, 'Recordatorio: {{titulo}} el {{fecha}} a las {{hora}} en {{ubicacion}}. {{descripcion}}');

INSERT INTO agenda_eventos (id_agenda_evento, id_evento, titulo, tipo, descripcion, ubicacion, fecha, hora, hora_fin, estado, fecha_creacion) VALUES
  (1, 1, 'Montaje de sonido',     'montaje',      'Instalar consola y parlantes', 'Pista principal', CURDATE() + INTERVAL 14 DAY, '15:00:00', '18:00:00', 'programada', @ahora),
  (2, 1, 'Reunion de produccion', 'reunion',      'Repaso del cronograma',        'Oficina',         CURDATE() + INTERVAL 12 DAY, '10:00:00', '11:00:00', 'programada', @ahora),
  (3, 2, 'Presentacion al cliente', 'presentacion', 'Propuesta de decoracion',    'Sala VIP 1',      CURDATE() + INTERVAL 18 DAY, '16:00:00', '17:00:00', 'programada', @ahora),
  (4, 3, 'Montaje orquesta',      'montaje',      'Tarima y luces',               'Terraza',         CURDATE() - INTERVAL 15 DAY, '16:00:00', '19:00:00', 'completada', @ahora),
  (5, 2, 'Plazo de pago',         'plazo',        'Anticipo del 50 %',            NULL,              CURDATE() + INTERVAL 15 DAY, '18:00:00', '18:30:00', 'programada', @ahora);

INSERT INTO agenda_evento_servicio (id_agenda_evento, id_servicio) VALUES (1, 3), (3, 4);

INSERT INTO evento_servicios (id_evento, id_servicio, cantidad, precio_unitario) VALUES
  (5, 4, 1, 350000),
  (5, 3, 1, 500000);

-- ---------------------------------------------------------------------
-- [016-pedidos] Pedidos (el entregado ya desconto sus existencias)
-- ---------------------------------------------------------------------
INSERT INTO pedidos (id_pedido, numero, fecha_hora, id_cliente, id_espacio, id_reserva, ubicacion, id_empleado, metodo_pago_previsto, total, estado, origen, fecha_entrega, id_usuario) VALUES
  (1, 'P-000001', NOW() - INTERVAL 3 DAY, 3,    1,    NULL, 'Mesa 1',     1, 'efectivo',      24000,  'entregado',              'interno', NOW() - INTERVAL 3 DAY + INTERVAL 12 MINUTE, 3),
  (2, 'P-000002', NOW() - INTERVAL 1 HOUR, NULL, NULL, NULL, 'Barra',      1, 'tarjeta',       56000,  'en_preparacion',         'interno', NULL, 3),
  (3, 'P-000003', NOW() - INTERVAL 2 DAY, 4,    4,    2,    'Sala VIP 1', 1, 'transferencia', 320000, 'pendiente_confirmacion', 'interno', NULL, 3),
  (4, 'P-000004', NOW() - INTERVAL 4 DAY, 2,    NULL, NULL, 'Barra',      1, 'efectivo',      12000,  'cancelado',              'interno', NULL, 3),
  (5, 'P-000005', NOW() - INTERVAL 1 DAY, 1,    1,    1,    'Mesa 1',     NULL, 'tarjeta',     240000, 'pendiente_confirmacion', 'cliente', NULL, 4);

INSERT INTO detalle_pedido (id_pedido, id_producto, id_servicio, cantidad, precio_unitario) VALUES
  (1, 2, NULL, 2, 12000),
  (2, 4, NULL, 2, 28000),
  (3, 3, NULL, 2, 160000),
  (4, 2, NULL, 1, 12000),
  (5, 1, NULL, 2, 120000);

UPDATE productos SET stock_actual = stock_actual - 2 WHERE id_producto = 2;
INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, stock_resultante, motivo, documento_ref, id_usuario, fecha)
  SELECT 2, 'pedido', -2, stock_actual, 'Pedido entregado P-000001', 'P-000001', 3, NOW() - INTERVAL 3 DAY FROM productos WHERE id_producto = 2;

-- ---------------------------------------------------------------------
-- [017-ventas] Ventas (las pagadas ya descontaron sus existencias)
-- ---------------------------------------------------------------------
INSERT INTO ventas (id_venta, comprobante_no, id_cliente, id_pedido, id_usuario, fecha_venta, metodo_pago, subtotal, descuento, impuesto, total, puntos, estado, motivo_anulacion, existencias_descontadas) VALUES
  (1, 'V-000001', NULL, NULL, 3, NOW() - INTERVAL 5 DAY, 'efectivo',      36000,  0,     0, 36000,  0,  'pagada',    NULL, 1),
  (2, 'V-000002', 3,    NULL, 3, NOW() - INTERVAL 4 DAY, 'tarjeta',       240000, 12000, 0, 228000, 0,  'pagada',    NULL, 1),
  (3, 'V-000003', 3,    1,    3, NOW() - INTERVAL 3 DAY, 'efectivo',      24000,  1200,  0, 22800,  0,  'pagada',    NULL, 1),
  (4, 'V-000004', 2,    NULL, 3, NOW() - INTERVAL 2 DAY, 'transferencia', 160000, 0,     0, 160000, 0,  'anulada',   'Error de digitacion', 0),
  (5, 'V-000005', NULL, NULL, 3, NOW() - INTERVAL 1 HOUR, 'efectivo',     12000,  0,     0, 12000,  0,  'pendiente', NULL, 0);

INSERT INTO detalle_ventas (id_venta, id_producto, id_servicio, cantidad, precio_unitario, descuento) VALUES
  (1, 2, NULL, 3, 12000, 0),
  (2, 1, NULL, 2, 120000, 12000),
  (3, 2, NULL, 2, 12000, 1200),
  (4, 3, NULL, 1, 160000, 0),
  (5, 2, NULL, 1, 12000, 0);

UPDATE pedidos SET estado = 'pagado' WHERE id_pedido = 1;
-- Existencias de las ventas pagadas 1 y 2 (la 3 viene del pedido 1, ya descontado).
UPDATE productos SET stock_actual = stock_actual - 3 WHERE id_producto = 2;
UPDATE productos SET stock_actual = stock_actual - 2 WHERE id_producto = 1;
INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, stock_resultante, motivo, documento_ref, id_usuario, fecha)
  SELECT 2, 'venta', -3, stock_actual, 'Venta V-000001', 'V-000001', 3, NOW() - INTERVAL 5 DAY FROM productos WHERE id_producto = 2;
INSERT INTO movimientos_inventario (id_producto, tipo, cantidad, stock_resultante, motivo, documento_ref, id_usuario, fecha)
  SELECT 1, 'venta', -2, stock_actual, 'Venta V-000002', 'V-000002', 3, NOW() - INTERVAL 4 DAY FROM productos WHERE id_producto = 1;


-- ---------------------------------------------------------------------
-- [018-notificaciones] Plantillas, listas, campanas, envios, vinculos de Telegram y suscripciones
-- (los chat_id son ficticios: las pruebas usan un cliente simulado de la Bot API)
-- ---------------------------------------------------------------------
INSERT INTO plantillas_mensaje (id_plantilla, nombre, tipo, titulo, cuerpo, estado, fecha_creacion) VALUES
  (1, 'Promo fin de semana', 'promocion',  '{{nombre}}, 2x1 en cocteles',   'Este viernes y sabado 2x1 en cocteles de 9 a 11 p. m. Te esperamos.', 'activo', @ahora),
  (2, 'Feliz cumpleanos',    'cumpleanos', 'Feliz cumpleanos, {{nombre}}!', 'En Ibiza Night Club celebramos contigo: usa el cupon {{cupon}} y recibe {{beneficio}}. Valido por 7 dias.', 'activo', @ahora),
  (3, 'Evento especial',     'evento',     '{{evento}}',                     'Te invitamos a {{evento}} el {{fecha}} a las {{hora}}. No te lo pierdas.', 'activo', @ahora),
  (4, 'Aviso antiguo',       'general',    'Aviso',                          'Plantilla en desuso', 'inactivo', @ahora);

INSERT INTO config_cumpleanos (id_config, activo, hora, id_plantilla, cupon, beneficio, ultimo_proceso, fecha_actualizacion) VALUES
  (1, 1, '10:00:00', 2, 'CUMPLE15', '15 % de descuento en tu consumo', NULL, @ahora);

INSERT INTO listas_destinatarios (id_lista, nombre, tipo_notificacion, criterios, fecha_creacion) VALUES
  (1, 'Frecuentes', 'promocion', '{"categoria": 2}', @ahora),
  (2, 'VIP',        'evento',    '{"soloVip": true}', @ahora);
INSERT INTO lista_cliente (id_lista, id_cliente, fecha_agregado) VALUES (1, 4, @ahora);

INSERT INTO vinculos_telegram (tipo_titular, id_titular, chat_id, usuario_telegram, estado, motivo_estado, vinculado_en, desvinculado_en) VALUES
  ('usuario', 4, 100000001, 'valentina_o', 'activo',   NULL, NOW() - INTERVAL 20 DAY, NULL),
  ('cliente', 7, 100000002, 'paola_a',     'inactivo', 'El usuario bloqueo el bot', NOW() - INTERVAL 30 DAY, NOW() - INTERVAL 7 DAY),
  ('usuario', 1, 100000003, 'laura_admin', 'activo',   NULL, NOW() - INTERVAL 60 DAY, NULL);

INSERT INTO suscripciones_cliente (id_cliente, tipo, suscrito, origen, fecha_actualizacion) VALUES
  (8, 'promocion', 0, 'correo', NOW() - INTERVAL 10 DAY);

INSERT INTO campanas (id_campana, tipo, titulo, cuerpo, id_plantilla, id_lista, id_evento, imagen_url, programada_para, recurrencia, estado, ultimo_envio, envios_realizados, id_usuario, fecha_creacion) VALUES
  (1, 'promocion', 'Viernes de cocteles', 'Este viernes 2x1 en cocteles de 9 a 11 p. m.', 1, 1, NULL, 'https://archivos.discoteca.local/campanas/cocteles.jpg', NOW() + INTERVAL 3 DAY, 'semanal', 'programada', NULL, 0, 1, @ahora),
  (2, 'promocion', 'Happy hour', 'Happy hour de 8 a 10 p. m.', NULL, 1, NULL, NULL, NOW() - INTERVAL 7 DAY, 'ninguna', 'enviada', NOW() - INTERVAL 7 DAY, 1, 1, NOW() - INTERVAL 8 DAY);

INSERT INTO envios (id_campana, tipo, id_cliente, destino, canal, id_mensaje_telegram, estado, motivo, asunto, fecha) VALUES
  (2, 'promocion', 1, '100000001', 'telegram', 501, 'enviado', NULL, 'Happy hour', NOW() - INTERVAL 7 DAY),
  (2, 'promocion', 7, '100000002', 'telegram', NULL, 'fallido', 'El usuario bloqueo el bot', 'Happy hour', NOW() - INTERVAL 7 DAY),
  (2, 'promocion', 4, 'lucas.fernandez@empresa.local', 'correo', NULL, 'enviado', NULL, 'Happy hour', NOW() - INTERVAL 7 DAY),
  (2, 'promocion', 8, 'felipe.cano@correo.local', NULL, NULL, 'omitido', 'Dado de baja', 'Happy hour', NOW() - INTERVAL 7 DAY);


-- ---------------------------------------------------------------------
-- [019-programa-puntos] Reglas (TBD-07: 1 punto por $ 1.000 y 10 por ingreso, sin vencimiento),
-- recompensas y saldo inicial de los clientes semilla como movimiento de ajuste (SC-001)
-- ---------------------------------------------------------------------
INSERT INTO reglas_puntos (id_regla, tipo, id_producto, id_servicio, valor_base, puntos, estado, fecha_creacion) VALUES
  (1, 'por_valor',    NULL, NULL, 1000, 1,   'activa',   @ahora),
  (2, 'por_ingreso',  NULL, NULL, NULL, 10,  'activa',   @ahora),
  (3, 'por_producto', 3,    NULL, NULL, 100, 'activa',   @ahora),
  (4, 'por_servicio', NULL, 2,    NULL, 300, 'inactiva', @ahora);

INSERT INTO recompensas (id_recompensa, nombre, descripcion, tipo, puntos_requeridos, id_producto, valor_descuento, stock, estado, fecha_creacion) VALUES
  (1, 'Entrada gratis',        'Ingreso sin cover una noche',         'entrada_gratis',  500,  NULL, NULL,  NULL, 'activa',   @ahora),
  (2, 'Mojito de cortesia',    'Un mojito en la barra',               'producto_gratis', 250,  4,    NULL,  20,   'activa',   @ahora),
  (3, 'Descuento de $ 20.000', 'En tu proxima compra',                'descuento',       400,  NULL, 20000, NULL, 'activa',   @ahora),
  (4, 'Botella de aguardiente','Botella de 750 ml para la mesa',      'producto_gratis', 1500, 1,    NULL,  0,    'activa',   @ahora),
  (5, 'Gorra Ibiza',           'Recompensa de temporada (retirada)',  'producto_gratis', 300,  NULL, NULL,  10,   'inactiva', @ahora);

INSERT INTO movimientos_puntos (id_cliente, tipo, puntos, saldo_resultante, descripcion, id_usuario, fecha)
  SELECT id_cliente, 'ajuste', puntos_acumulados, puntos_acumulados, 'Saldo inicial del programa', 1, NOW() - INTERVAL 30 DAY
  FROM clientes WHERE COALESCE(puntos_acumulados, 0) > 0;
UPDATE clientes SET puntos_acumulados = COALESCE(puntos_acumulados, 0), fecha_actualizacion_puntos = NOW() - INTERVAL 30 DAY;

-- ---------------------------------------------------------------------
-- 2026-12-05 Permisos creados por el administrador = paquetes de acciones (permiso_accion).
-- Ejemplo: "Consulta de permisos" deja VER roles y permisos, pero no crearlos ni editarlos.
-- ---------------------------------------------------------------------
INSERT INTO permisos (nombre_permiso, descripcion, estado, modulo, fecha_creacion, tipo) VALUES
  ('Consulta de permisos', 'Ver roles y permisos sin poder crearlos ni modificarlos', 'activo', 'personalizados', @ahora, 'paquete'),
  ('Cajero de barra',      'Registrar ventas y consultar productos y pedidos',      'activo', 'personalizados', @ahora, 'paquete');
INSERT INTO permiso_accion (id_permiso, id_accion)
  SELECT paquete.id_permiso, a.id_permiso FROM permisos paquete INNER JOIN permisos a
    ON (paquete.nombre_permiso = 'Consulta de permisos' AND a.nombre_permiso IN ('roles.ver', 'permisos.ver'))
    OR (paquete.nombre_permiso = 'Cajero de barra' AND a.nombre_permiso IN ('ventas.crear', 'ventas.ver', 'productos.ver', 'pedidos.ver'));

-- 2026-12-05 Ciudades de los clientes semilla con su municipio DIVIPOLA (codigo DANE).
UPDATE clientes SET ciudad = 'Medellín', departamento = 'Antioquia', codigo_municipio = '05001' WHERE ciudad IN ('Medellin', 'Medellín');
UPDATE clientes SET ciudad = 'Envigado', departamento = 'Antioquia', codigo_municipio = '05266' WHERE ciudad = 'Envigado';
UPDATE clientes SET ciudad = 'Sabaneta', departamento = 'Antioquia', codigo_municipio = '05631' WHERE ciudad = 'Sabaneta';
