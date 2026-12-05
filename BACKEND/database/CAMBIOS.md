# Cambios al modelo físico

Base: `schemadatabases.sql`, el modelo físico original del curso (exportado de MySQL Workbench), ya retirado del repositorio: `01_schema.sql` lo contiene junto con los cambios de abajo. Política de **mínimo cambio** (constitución v2.0.0, Principio IV): se conservan los nombres existentes y solo se agrega lo que una spec exige.

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-26 | general | Se quitó el prefijo fijo `` `discoteca`. `` y las líneas `CREATE SCHEMA` / `USE`; `scripts/db.js` crea la BD con el nombre de `DB_NAME` | Permite una BD de pruebas (`DB_NAME_TEST`) con el mismo script |
| 2026-11-26 | general | Juego de caracteres `utf8` → `utf8mb4` (colación `utf8mb4_0900_ai_ci`) en todas las tablas | Constitución IV; la colación `_ci` hace que los `UNIQUE` no distingan mayúsculas (FR-001) |
| 2026-11-26 | 001-roles-permisos | `roles.es_base TINYINT(1) NOT NULL DEFAULT 0` | RN-01 / RN-04: los roles base no se inactivan aunque se renombren |
| 2026-11-26 | 001-roles-permisos | `roles.fecha_actualizacion DATETIME NULL` | FR-002: mostrar fecha de modificación |
| 2026-11-26 | 001-roles-permisos | `permisos.modulo VARCHAR(40) NOT NULL` + índice `modulo_IDX` | FR-008 / FR-009: agrupar y filtrar por módulo |
| 2026-11-26 | 001-roles-permisos | `permisos.fecha_creacion DATETIME NOT NULL` | FR-008: fecha y hora de creación |
| 2026-11-26 | 001-roles-permisos | Nueva tabla `bitacora` (id_usuario, fecha_hora, modulo, accion, entidad, id_entidad, valor_anterior JSON, valor_nuevo JSON) | RNF-SEG-07 / FR-014: auditoría transversal, reutilizable por las demás specs |

Nombres que se conservan aunque la spec use otros (los modelos traducen):

| Tabla | Columna física | Nombre en la spec / API |
|---|---|---|
| roles | `nombre_rol`, `fecha_creacion` | `nombre`, `created_at` → `fechaCreacion` |
| permisos | `nombre_permiso` | `nombre` |
| rol_permiso | `roles_id_rol`, `permisos_id_permisos` | `id_rol`, `id_permiso` |

## 002-gestion-usuarios

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 002-gestion-usuarios | `usuarios.nombre_usuario VARCHAR(30) NOT NULL` + índice `nombre_usuario_UNIQUE` | FR-001 / RN-05: nombre de usuario único y no modificable |
| 2026-11-27 | 002-gestion-usuarios | `usuarios.fecha_actualizacion DATETIME NULL` | FR-003: fecha y hora de la última actualización |
| 2026-11-27 | 002-gestion-usuarios | HistorialUsuario **no** crea tabla: usa `bitacora` con `entidad = 'usuario'` | Constitución IV (bitácora única) |

Nombres conservados: `usuarios.email` → `correo`; `primer_nombre`…`segundo_apellido` → `nombreCompleto` (calculado); `fecha_creacion` → `fechaCreacion`.

## 003-gestion-acceso

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 003-gestion-acceso | `accesos.id_usuario` pasa a `NULL` | FR-003: se registran intentos con usuarios inexistentes |
| 2026-11-27 | 003-gestion-acceso | `accesos.usuario_ingresado VARCHAR(120)`, `accesos.tipo_dispositivo VARCHAR(30)`, índice `fecha_hora_IDX` | FR-003 / FR-009 |
| 2026-11-27 | 003-gestion-acceso | `usuarios.intentos_fallidos INT DEFAULT 0`, `usuarios.bloqueado_hasta DATETIME NULL` | FR-002 / RN-06: bloqueo de 15 min tras 3 fallos |
| 2026-11-27 | 003-gestion-acceso | Nueva tabla `tokens_recuperacion` (hash SHA-256, expira_en, usado) | FR-005 / FR-006 / RN-06 |
| 2026-11-27 | 003-gestion-acceso | Nueva tabla `tokens_revocados` (jti del JWT) | FR-008: invalidar el token en el servidor |

Nombres conservados: `accesos.resultado` (ENUM exitoso/fallido) → `exitoso` booleano; `ip_origen` → `ip`.

## 004-proveedores

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 004-proveedores | `proveedores.estado` agrega `'suspendido'` | FR-005 |
| 2026-11-27 | 004-proveedores | `proveedores.tipo_documento ENUM('NIT','CC','CE')`, `nombre_contacto`, `tipo_producto`, `fecha_creacion`, `fecha_actualizacion` | FR-001 / FR-004 |
| 2026-11-27 | 004-proveedores | Nueva tabla `documentos_proveedor` (referencia url + nombre, formato, tamaño) | FR-002 (sin carga binaria: decisión «solo JSON») |

Nombres conservados: `nombre` → `razonSocial`, `nit` → `numeroDocumento`, `email` → `correo`. HistorialProveedor usa `bitacora`.

## 005-productos-existencias

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 005-productos-existencias | `productos.estado` agrega `'agotado'` | FR-008 / RN-09 |
| 2026-11-27 | 005-productos-existencias | `productos.codigo VARCHAR(20)` UNIQUE, `tipo` ENUM, `unidad`, `costo_promedio DECIMAL(12,2)`, `contiene_alcohol`, `fecha_creacion`, `fecha_actualizacion` | FR-001 |
| 2026-11-27 | 005-productos-existencias | Nueva tabla `movimientos_inventario` (cantidad con signo, stock_resultante, documento_ref, fecha_referencia) | FR-002 / FR-005 / RN-08 |
| 2026-11-27 | 005-productos-existencias | Nueva tabla `config_alertas_stock` (una fila) con `ultimo_envio` | FR-010 / FR-011 |

Nombres conservados: `stock_actual` → `existencia`; `precio_venta` DECIMAL(10,2).

## 006-compras

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 006-compras | `compras.estado` → `('pendiente','aprobada','pagada','recibida','anulada')` (se retira `confirmada`, sin datos) | RN-10 |
| 2026-11-27 | 006-compras | `compras.numero VARCHAR(20)` UNIQUE, `descripcion VARCHAR(300)`, `id_usuario` FK, `fecha_creacion`, `fecha_actualizacion` | FR-001 / FR-004 |
| 2026-11-27 | 006-compras | Nueva tabla `adjuntos_compra` (referencia al archivo) | FR-002 |

Nombres conservados: `detalle_compras.precio_unitario` → `costoUnitario`; `fecha_compra` DATETIME → `fechaCompra` (fecha). HistorialEstadoCompra usa `bitacora`.

## 007-clientes

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 007-clientes | `categoria_cliente.fecha_creacion`, `fecha_actualizacion`; índice UNIQUE `nombre` | FR-001 / FR-003 |
| 2026-11-27 | 007-clientes | `clientes.id_usuario` FK UNIQUE, `tipo_documento`, `direccion`, `ciudad`, `genero`, `acepta_datos`, `acepta_promociones`, `fecha_creacion`, `fecha_actualizacion`; índice UNIQUE `email` | FR-005, FR-012, FR-013, RNF-PRI-01 |
| 2026-11-27 | 007-clientes | Nueva tabla `codigos_qr` (token opaco CHAR(32)) | FR-007 (y 009 FR-003/FR-004) |

Nombres conservados: `documento` → `numeroDocumento`, `email` → `correo`, `puntos_acumulados` → `saldoPuntos`, `id_categoria_cliente` → `categoria.id`; estado de categoría `activo/inactivo`. HistorialCliente usa `bitacora`.

## 008-clientes-vip

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 008-clientes-vip | Nueva tabla `niveles_vip` | FR-007 / FR-008 (TBD-05 configurable) |
| 2026-11-27 | 008-clientes-vip | Nueva tabla `clientes_vip` (UNIQUE `id_cliente`) | FR-001 / RN-14 |
| 2026-11-27 | 008-clientes-vip | Nueva tabla `adjuntos_vip` | FR-001 |

`clientes.es_vip` se conserva como bandera derivada de la condición activa.

## 009-control-entradas

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 009-control-entradas | `ingresos.tipo`, `noche_operacion`, `metodo`, `prioritario`; índice `noche_cliente_IDX` | FR-006, FR-008, FR-013 |
| 2026-11-27 | 009-control-entradas | Nueva tabla `intentos_fallidos` | FR-007 |
| 2026-11-27 | 009-control-entradas | Nueva tabla `config_aforo` (una fila) | FR-012 / RNF-SAF-02 (TBD-04: 300 / 90 %) |

Nombres conservados: `puerta_acceso` → `puerta`, `validado_por` → `idUsuario` (empleado), `fecha` + `hora` → `fechaHora`.

## 010-servicios

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 010-servicios | `servicios.categoria` ENUM, `imagen_url`, `fecha_creacion`, `fecha_actualizacion`; UNIQUE `nombre`; `descripcion` VARCHAR(255) → VARCHAR(500) | FR-001 / FR-004 |

## 011-empleados

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 011-empleados | `categoria_empleado.nombre` ENUM('DJ','mesero','ingreso','administrativo') → VARCHAR(50) UNIQUE; `fecha_creacion`, `fecha_actualizacion` | FR-001 (HU-67 registra «Bartender») |
| 2026-11-27 | 011-empleados | `empleados.tipo_documento`, `fecha_nacimiento`, `direccion`, `fecha_ingreso`, `id_usuario` FK UNIQUE, `acepta_datos`, `fecha_creacion`, `fecha_actualizacion` | FR-005, FR-006, RNF-PRI-01 |

Nombres conservados: `documento` → `numeroDocumento`, `email` → `correo`, `id_categoria_empleado` → `categoria.id`. HistorialEmpleado usa `bitacora`.

## 012-agenda-empleados

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-27 | 012-agenda-empleados | `agenda_empleado.titulo`, `descripcion`, `id_agenda_evento` FK, `fecha_creacion`, `fecha_actualizacion`; índice `empleado_fecha_IDX` | FR-001, FR-003, FR-006 |

Se conservan `fecha`/`hora_inicio`/`hora_fin` (fin al día siguiente si `hora_fin ≤ hora_inicio`) y el ENUM `programada/completada/cancelada`.

## 013-reservas

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 013-reservas | Nueva tabla `espacios` | FR-001 |
| 2026-11-28 | 013-reservas | `reservas.estado` agrega `'cumplida'`; columnas `id_espacio` FK, `hora_fin`, `numero_personas`, `origen`, `observaciones`, `id_usuario`, `fecha_creacion`, `fecha_actualizacion`; UNIQUE `codigo_qr`; índice `espacio_fecha_IDX` | FR-002, FR-006, RN-21, RN-23 |
| 2026-11-28 | 013-reservas | `detalle_reserva.descuento DECIMAL(5,2)` (% VIP) | FR-004 |
| 2026-11-28 | 013-reservas | Rol Cliente: `reservas.crear`/`reservas.ver` → `reservas.propias` (datos semilla) | RNF-PRI-02 |

Nombres conservados: `codigo_qr` → `codigo`, `hora` → inicio, `tipo_espacio` `vip` ↔ `sala_vip`, `descuento` → `descuentoTotal`. HistorialReserva usa `bitacora`.

## 014-eventos

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 014-eventos | `evento.estado` agrega `'solicitado'`; columnas `codigo` UNIQUE, `tipo`, `descripcion`, `ubicacion`, `fecha_fin`, `capacidad_maxima`, `imagen_url`, `id_cliente` FK, `motivo_cancelacion`, fechas | FR-001, FR-002, FR-007, FR-008 |
| 2026-11-28 | 014-eventos | Nuevas tablas `adjuntos_evento` y `tematicas` | FR-003, FR-010, FR-011 |
| 2026-11-28 | 014-eventos | `ficha_tecnica.id_tematica` FK, `franja_inicio`, `franja_fin`, `estado`, fechas; `observaciones` VARCHAR(255) → 500 | FR-010, FR-013, FR-014 |
| 2026-11-28 | 014-eventos | `ficha_servicio.registrado TINYINT` | FR-015 / RN-25 |

Nombres conservados: `fecha`/`hora_inicio` → inicio, `hora_fin` (+ `fecha_fin`) → fin, `ficha_tecnica.tematica` y `franja_horaria` como copia legible, `cantidad_requerida` → cantidad.

## 015-agenda-eventos

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 015-agenda-eventos | `agenda_eventos.estado` agrega `'en_progreso'`; columnas `titulo`, `tipo`, `ubicacion`, `hora_fin`, `id_usuario_actualiza`, fechas; `descripcion` 250 → 500 | FR-001, FR-003, RN-29 |
| 2026-11-28 | 015-agenda-eventos | Nuevas tablas `agenda_evento_servicio`, `config_recordatorios`, `notificaciones_evento`, `evento_servicios` | FR-005, FR-008, FR-009, FR-015 |

ActividadEmpleado usa `agenda_empleado.id_agenda_evento` (columna agregada en la 012).

## 016-pedidos

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 016-pedidos | Nuevas tablas `pedidos` y `detalle_pedido` | FR-001..FR-011 (no existían en el modelo físico) |

## 017-ventas

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 017-ventas | `ventas.id_cliente` NULL (consumidor final); `metodo_pago` agrega `'mixto'`; columnas `id_pedido` FK, `id_usuario` FK, `subtotal`, `descuento`, `impuesto`, `motivo_anulacion`, `existencias_descontadas`, `fecha_actualizacion` | FR-001, FR-004, FR-008, RN-33, RN-34 |
| 2026-11-28 | 017-ventas | `detalle_ventas.id_producto` NULL; columnas `id_servicio`, `descuento` (monto) | FR-001, FR-002 |
| 2026-11-28 | 017-ventas | Permisos `ventas.cambiar_estado`, `ventas.reporte` (Empleado, con `ventas.crear`) | FR-007, FR-011 |

Nombres conservados: `comprobante_no` → `numeroComprobante`, `fecha_venta` → `fechaHora`, `puntos` → `puntosOtorgados`, `pendiente` = «pendiente de pago». HistorialVenta usa `bitacora`. `impuesto` queda en 0 (precios con impuestos incluidos, FR-012).

## 018-notificaciones

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 018-notificaciones | Nuevas tablas `vinculos_telegram` y `codigos_vinculacion` (canal Telegram) | FR-000, FR-002, FR-014 |
| 2026-11-28 | 018-notificaciones | Nuevas tablas `plantillas_mensaje`, `listas_destinatarios`, `lista_cliente`, `campanas` (con `imagen_url`/`video_url` como AdjuntoCampana) y `envios` | FR-001..FR-011 |
| 2026-11-28 | 018-notificaciones | Nuevas tablas `suscripciones_cliente` (baja por tipo) y `config_cumpleanos` | FR-005, FR-012, RN-36 |
| 2026-11-28 | 018-notificaciones | Permisos `notificaciones.campanas/eventos/plantillas/listas/metricas/cumpleanos` y `telegram.vincular_clientes` | RNF-SEG-04 |

El modelo físico no tenía notificaciones: todas las tablas son nuevas. `clientes.acepta_promociones` (007) sigue siendo la autorización general de RNF-PRI-01; `suscripciones_cliente` solo guarda las bajas por tipo.

## 019-programa-puntos

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 019-programa-puntos | `clientes.fecha_actualizacion_puntos` DATETIME | FR-004 |
| 2026-11-28 | 019-programa-puntos | Nuevas tablas `reglas_puntos`, `recompensas` y `movimientos_puntos` (UNIQUE `id_cliente` + `noche_ingreso`) | FR-001, FR-002, FR-004..FR-008 |
| 2026-11-28 | 019-programa-puntos | Permisos `programa_puntos.reglas/recompensas/consultar/canjes/reporte` | RNF-SEG-04 |
| 2026-11-28 | 019-programa-puntos | Seed: saldo inicial de los clientes como movimiento `ajuste` | SC-001 |

Nombres conservados: `clientes.puntos_acumulados` → `saldo`; `ventas.puntos` → `puntosOtorgados` (017).

## 020-desempeno

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-11-28 | 020-desempeno | Permiso `indicadores.ver` (Administrador y Empleado). `reportes.ver` sigue inactivo | FR-001..FR-006, TBD-11 |

Sin tablas ni columnas nuevas: los indicadores son consultas de solo lectura sobre las tablas de 007-017.

## 022-administracion-telegram

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-12-04 | 022-administracion-telegram | Permiso `telegram.administrar` (módulo `telegram`, solo Administrador) | FR-009, RNF-SEG-04 |
| 2026-12-05 | 016 / 015 (datos de prueba) | El rol Cliente recibe `productos.ver` y `servicios.ver` (solo lectura) | HU-117, HU-119 y HU-110: el cliente arma su pre-pedido y elige los servicios de su fiesta desde el catálogo |

Sin tablas ni columnas nuevas: el perfil del bot vive en Telegram; los vínculos y envíos reutilizan `vinculos_telegram` y `envios` (018).

## 2026-12-05 · Ajustes pedidos por el equipo

| Fecha | Spec | Cambio | Justificación |
|---|---|---|---|
| 2026-12-05 | 001-roles-permisos | `permisos.tipo ENUM('accion','paquete')` y nueva tabla `permiso_accion (id_permiso, id_accion)`; nueva acción `permisos.editar` | Un permiso creado por el administrador agrupa acciones del sistema y concede exactamente esas |
| 2026-12-05 | 007-clientes | `clientes.departamento VARCHAR(80)` y `clientes.codigo_municipio CHAR(5)` | El lugar se elige de la DIVIPOLA del DANE (`src/data/divipola.json`); `ciudad` guarda el nombre del municipio |
| 2026-12-05 | 009-control-entradas | Nueva tabla `personas_ingreso`; `ingresos.id_cliente` pasa a `NULL` y se agrega `ingresos.id_persona` | El registro rápido en la puerta no crea cuenta; al crearse el cliente con el mismo documento sus ingresos pasan a él |
| 2026-12-05 | 013-reservas | `espacios.precio_reserva DECIMAL(12,2)` | Se muestra el valor de la reserva junto al consumo mínimo. Un espacio se reserva una vez por noche (regla en el servicio, sin cambio de tabla) |
| 2026-12-05 | 015-agenda-eventos | `agenda_eventos.id_usuario_crea INT NULL` y permiso `agenda_eventos.todas` (solo Administrador) | Sin ese permiso el empleado solo ve, reporta y modifica las actividades que creó o en las que está asignado |
| 2026-12-05 | 018-notificaciones | `listas_destinatarios.automatica TINYINT(1)` y `clave_automatica VARCHAR(40) UNIQUE` | Listas que mantiene el sistema: todos los que aceptan notificaciones, por género, por ciudad y por mes de cumpleaños |

Para una base que ya existe sin borrar datos, las sentencias equivalentes son `ALTER TABLE … ADD COLUMN`, el `CREATE TABLE personas_ingreso` y los `INSERT IGNORE` de los dos permisos nuevos (con su asignación al rol 1). `npm run db:reset` crea todo desde cero.
