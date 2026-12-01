# Data Model: Clientes y categorías de clientes

## `categoria_cliente` (existente + cambios)

`id_categoria_cliente` → id; `nombre` VARCHAR(60) **UNIQUE** (3–50); `descripcion` (≤ 200); `estado` ENUM('activo','inactivo') (spec: activa/inactiva); **`fecha_creacion`**, **`fecha_actualizacion`**. `totalClientes` calculado.

## `clientes` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_cliente | id | |
| **id_usuario** FK UNIQUE NULL | idUsuario / tieneCuenta | cuenta en línea |
| **tipo_documento** ENUM('CC','CE','PAS','PPT') | tipoDocumento | |
| documento UNIQUE | numero_documento → numeroDocumento | 5–15 |
| primer_nombre, segundo_nombre, primer_apellido, segundo_apellido | nombre, apellido → nombreCompleto | se conservan |
| fecha_nacimiento DATE | fechaNacimiento | edad ≥ 18 (RN-02) |
| email **UNIQUE** | correo | |
| telefono | telefono | 10 dígitos |
| **direccion**, **ciudad**, **genero** | | nuevos |
| id_categoria_cliente FK | categoria { id, nombre } | activa (RN-12) |
| es_vip | esVip | lo gestiona la 008 |
| **acepta_datos**, **acepta_promociones** | aceptaDatos (obligatorio), aceptaPromociones (por defecto false) | Ley 1581 |
| puntos_acumulados | saldoPuntos | spec 019 |
| estado | estado | RN-13 |
| **fecha_creacion**, **fecha_actualizacion** | | |

## `codigos_qr` (CodigoQR, nueva)

`id_qr`, `id_cliente` FK, `token` CHAR(32) UNIQUE (aleatorio, opaco), `estado` ENUM('activo','inactivo'), `generado_en`, `desactivado_en`. Índice (`id_cliente`, `estado`).

## HistorialCliente → `bitacora`

`entidad='cliente'`: `crear`, `actualizar` (solo campos cambiados), `cambiar_estado`, `registro_en_linea`, `vincular_cuenta`. `entidad='categoria_cliente'`: `crear`, `actualizar`, `cambiar_estado`.
