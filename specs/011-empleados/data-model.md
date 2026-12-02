# Data Model: Empleados

## `categoria_empleado` (existente + cambios)

`id_categoria_empleado` → id; `nombre` **ENUM → VARCHAR(50) UNIQUE**; `descripcion` (≤ 200); `estado` activo/inactivo (spec: activa/inactiva); **`fecha_creacion`**, **`fecha_actualizacion`**. `totalEmpleados` calculado.

## `empleados` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_empleado | id | |
| primer_nombre … segundo_apellido | nombre, apellido → nombreCompleto | se conservan |
| **tipo_documento** ENUM('CC','CE','PPT') | tipoDocumento | |
| documento UNIQUE | numeroDocumento | |
| **fecha_nacimiento** DATE | fechaNacimiento | edad ≥ 18 |
| telefono, email | telefono, correo | |
| **direccion** | direccion | |
| id_categoria_empleado FK | categoria { id, nombre } | activa (RN-18) |
| **fecha_ingreso** DATE | fechaIngreso | ≤ hoy |
| **id_usuario** FK UNIQUE | usuario { id, nombreUsuario } | FR-006 |
| **acepta_datos** | aceptaDatos | Ley 1581 |
| estado | estado | |
| **fecha_creacion**, **fecha_actualizacion** | | |

## HistorialEmpleado → `bitacora`

`entidad='empleado'`: `crear`, `actualizar` (campo, valor anterior y nuevo), `cambiar_estado` (con `turnosAfectados`, `turnosCancelados`).

## Relación con la agenda (012)

Al inactivar se consultan `agenda_empleado` con `estado='programada'` y `fecha >= hoy`.
