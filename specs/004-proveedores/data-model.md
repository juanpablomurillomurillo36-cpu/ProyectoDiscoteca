# Data Model: Proveedores

## `proveedores` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_proveedor | id | |
| **tipo_documento** ENUM('NIT','CC','CE') | tipoDocumento | nuevo |
| nit VARCHAR(30) UNIQUE | numero_documento → numeroDocumento | 5–15, `[0-9A-Za-z-]` |
| nombre VARCHAR(120) | razon_social → razonSocial | 3–100 |
| direccion VARCHAR(200) | direccion | ≤120 |
| **nombre_contacto** VARCHAR(80) | nombreContacto | nuevo |
| telefono VARCHAR(20) | telefono | 10 dígitos |
| email VARCHAR(120) | correo | válido ≤100 |
| **tipo_producto** VARCHAR(60) | tipoProducto | nuevo, filtro HU-21 |
| estado ENUM('activo','inactivo',**'suspendido'**) | estado | se agrega `suspendido` |
| **fecha_creacion**, **fecha_actualizacion** | fechaCreacion, fechaActualizacion | nuevas |

## `documentos_proveedor` (DocumentoProveedor, nueva)

`id_documento`, `id_proveedor` FK, `tipo` ENUM('RUT','camara_comercio','contrato','certificacion','otro'), `url`, `nombre_archivo`, `formato` ENUM('pdf','jpg','png'), `tamano_bytes` (≤ 5 242 880), `id_usuario` FK, `fecha_carga`.

## HistorialProveedor → `bitacora`

`entidad='proveedor'`; acciones `crear`, `actualizar` (solo campos cambiados), `cambiar_estado` (`valor_nuevo = { estado, nota }`), `adjuntar_documento`.

## Modelos POO

- `Proveedor`: `#id #tipoDocumento #numeroDocumento #razonSocial #direccion #nombreContacto #telefono #correo #tipoProducto #estado #fechaCreacion #fechaActualizacion #documentos #historial`; dominio `puedeRecibirCompras()` (RN-07), `cambiarEstado()`, `aInstantanea()`; `static CAMPOS_EDITABLES`.
- `DocumentoProveedor`: `excedeTamano()`, `static formatoDe(nombreArchivo)`.

## Estados

`activo ⇄ inactivo ⇄ suspendido` (cualquier transición, siempre con nota). Solo `activo` recibe compras.
