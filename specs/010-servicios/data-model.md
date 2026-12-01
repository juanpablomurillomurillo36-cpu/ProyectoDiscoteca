# Data Model: Servicios

## `servicios` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_servicio | id | |
| nombre VARCHAR(120) **UNIQUE** | nombre (3–80) | |
| descripcion VARCHAR(**500**) | descripcion | antes 255 |
| **categoria** ENUM('alquiler_espacio','servicio_adicional') | categoria | nuevo |
| precio DECIMAL(10,2) | precio (≥ 0) | se conserva el tipo |
| **imagen_url** VARCHAR(255) | imagenUrl / imagenes[] | nuevo |
| estado | estado | RN-17 |
| **fecha_creacion**, **fecha_actualizacion** | | nuevos |

## Modelo POO

`Servicio`: `#id #nombre #descripcion #categoria #precio #imagenUrl #estado #fechaCreacion #fechaActualizacion`; dominio `estaActivo()` (RN-17), `cambiarEstado()`, `aInstantanea()`; `static CAMPOS_EDITABLES`.

Auditoría en `bitacora` (`entidad='servicio'`).
