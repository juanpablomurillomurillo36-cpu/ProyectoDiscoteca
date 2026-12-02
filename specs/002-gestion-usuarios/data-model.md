# Data Model: Gestión de usuarios

Mínimo cambio sobre `schemadatabases.sql` (constitución IV). Cambios registrados en `BACKEND/database/CAMBIOS.md`.

## `usuarios` (existente + 2 columnas)

| Columna | Tipo | Spec / API | Nota |
|---|---|---|---|
| id_usuario | INT PK AI | id | |
| id_rol | INT FK → roles | idRol / rol { id, nombre } | rol activo al registrar o cambiar |
| **nombre_usuario** | VARCHAR(30) UNIQUE | nombreUsuario | **nuevo**: FR-001, RN-05; 4–30, `[A-Za-z0-9._]`, no modificable |
| primer_nombre, segundo_nombre, primer_apellido, segundo_apellido | VARCHAR(45) | nombre_completo → `nombreCompleto` (calculado) | se conservan (D1) |
| email | VARCHAR(120) UNIQUE | correo | minúsculas |
| contrasena_hash | VARCHAR(255) | — | bcrypt costo 10; nunca en la API |
| telefono | VARCHAR(20) NULL | telefono | `+?` y 7–15 dígitos |
| estado | ENUM('activo','inactivo') | estado | |
| fecha_creacion | DATETIME | created_at → fechaCreacion | |
| **fecha_actualizacion** | DATETIME NULL | updated_at → fechaActualizacion | **nuevo**: FR-003 |

## HistorialUsuario → `bitacora`

`entidad = 'usuario'`, `modulo = 'usuarios'`, acciones `crear`, `actualizar`, `cambiar_estado`. `valor_anterior`/`valor_nuevo` con la instantánea del usuario **sin contraseña** (en `actualizar` se agrega `contrasenaCambiada: bool`). `id_usuario` de la bitácora = autor del cambio.

## Modelo POO

| Clase | Campos privados | Dominio | Conversión |
|---|---|---|---|
| `Usuario` | `#id #idRol #nombreRol #nombreUsuario #primerNombre #segundoNombre #primerApellido #segundoApellido #correo #contrasenaHash #telefono #estado #fechaCreacion #fechaActualizacion` | `nombreCompleto`, `estaActivo()`, `cambiarEstado()`, `marcarActualizado()`, `aInstantanea()`; `nombreUsuario` solo lectura | `desdeFila`, `desdeJSON`, `aFilaBaseDatos`, `toJSON` (sin hash) |

## Transiciones de estado

- `activo → inactivo`: 409 si es el único usuario activo con rol Administrador (FR-005). El usuario inactivo recibe 401 en su siguiente petición (middleware `autenticar`).
- Mismo estado → 409 «El usuario ya está activo/inactivo».
