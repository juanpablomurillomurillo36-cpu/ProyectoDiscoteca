# Data Model: Roles y permisos

Política de la constitución v2.0.0 (Principio IV): **mínimo cambio** sobre `schemadatabases.sql`. Se conservan los nombres físicos. Los modelos traducen a los nombres de la spec. Cada cambio queda registrado en `BACKEND/database/CAMBIOS.md`.

## Tablas

### `roles` (existente + 2 columnas)

| Columna | Tipo | Spec | Nota |
|---|---|---|---|
| id_rol | INT PK AI | id_rol | |
| nombre_rol | VARCHAR(50) UNIQUE | nombre (3–40) | la longitud 40 se valida en el servicio; el `UNIQUE` no distingue mayúsculas por la colación `utf8mb4_0900_ai_ci` |
| descripcion | VARCHAR(255) NULL | descripcion (≤150) | se valida a 150 |
| estado | ENUM('activo','inactivo') | estado | |
| fecha_creacion | DATETIME | created_at | |
| **es_base** | TINYINT(1) DEFAULT 0 | — | **nuevo**: RN-01/RN-04 |
| **fecha_actualizacion** | DATETIME NULL | updated_at | **nuevo**: FR-002 |

### `permisos` (existente + 2 columnas)

| Columna | Tipo | Spec | Nota |
|---|---|---|---|
| id_permiso | INT PK AI | id_permiso | |
| nombre_permiso | VARCHAR(80) UNIQUE | nombre `modulo.accion` | formato `^[a-z_]+\.[a-z_]+$`, ≤60 |
| descripcion | VARCHAR(255) NULL | descripcion (≤150) | |
| estado | ENUM('activo','inactivo') | estado | |
| **modulo** | VARCHAR(40), índice | modulo | **nuevo**: FR-008/FR-009, derivado del nombre |
| **fecha_creacion** | DATETIME | created_at | **nuevo**: FR-008 |

### `rol_permiso` (sin cambios)

| Columna | Spec |
|---|---|
| roles_id_rol FK → roles | id_rol |
| permisos_id_permisos FK → permisos | id_permiso |
| PK (roles_id_rol, permisos_id_permisos) | PK compuesta, impide duplicados (RN-03) |

### `bitacora` (nueva, transversal)

| Columna | Tipo | Uso |
|---|---|---|
| id_bitacora | INT PK AI | |
| id_usuario | INT FK → usuarios NULL | quién |
| fecha_hora | DATETIME | cuándo (hora del servidor) |
| modulo | VARCHAR(40) | `roles` / `permisos` |
| accion | VARCHAR(60) | `crear`, `actualizar`, `cambiar_estado`, `asignar_permisos` |
| entidad | VARCHAR(60) | `rol`, `permiso` |
| id_entidad | INT | id afectado |
| valor_anterior / valor_nuevo | JSON | qué cambió; en asignaciones incluye `agregados` y `retirados` (FR-014) |

## Modelos POO (`BACKEND/src/models`)

| Clase | Campos privados | Métodos de dominio | Conversión |
|---|---|---|---|
| `Rol` | `#id #nombre #descripcion #estado #esBase #fechaCreacion #fechaActualizacion #permisos #totalPermisos #totalUsuarios` | `estaActivo()`, `activar()`, `inactivar()`, `asignarPermisos(lista)`, `idsPermisos()` | `desdeFila`, `desdeJSON`, `aFilaBaseDatos`, `toJSON` |
| `Permiso` | `#id #nombre #descripcion #modulo #estado #fechaCreacion #asignado` | `estaActivo()`, `activar()`, `inactivar()`, `static moduloDe(nombre)` | `desdeFila`, `desdeJSON`, `aFilaBaseDatos`, `toJSON` |
| `Bitacora` | `#id #idUsuario #fechaHora #modulo #accion #entidad #idEntidad #valorAnterior #valorNuevo` | — | `desdeFila`, `aFilaBaseDatos`, `toJSON` |

## Transiciones de estado

- Rol `activo → inactivo`: rechazado (409) si `es_base = 1` o si tiene usuarios con `estado = 'activo'` (RN-04).
- Permiso `activo → inactivo`: rechazado (409) si está en `rol_permiso` (RN-03). Si procede, se notifica a los demás administradores (FR-012).
- `inactivo → activo`: siempre permitido.
- Cambiar al mismo estado → 409 «El rol ya está activo/inactivo».
