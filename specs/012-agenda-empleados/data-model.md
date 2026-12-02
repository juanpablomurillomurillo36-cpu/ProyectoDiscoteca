# Data Model: Agenda de empleados

## `agenda_empleado` (existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_agenda_empleado | id_agenda → id | |
| id_empleados FK | empleado { id, nombreCompleto } | activo (RN-18) |
| id_servicios FK NULL | servicio { id, nombre } | activo, opcional |
| id_evento FK NULL | idEvento | 014 |
| **id_agenda_evento** FK NULL | id_actividad_evento → idAgendaEvento | nuevo (015) |
| fecha + hora_inicio | inicio | |
| hora_fin (fin al día siguiente si ≤ hora_inicio) | fin | > inicio, ≤ 24 h |
| **titulo** VARCHAR(80) | titulo (3–80) | nuevo |
| **descripcion** VARCHAR(300) | descripcion | nuevo |
| estado ENUM('programada','completada','cancelada') | pendiente/completado/cancelado | se conserva |
| **fecha_creacion**, **fecha_actualizacion** | | nuevos |

Índice nuevo (`id_empleados`, `fecha`).

## Modelo POO

`AgendaEmpleado`: `#inicio`/`#fin` como `Date`; dominio `errorDeHorario()` (RN-19), `horasProgramadas()`, `esEditable()`, `puedePasarA()`, `reprogramar()`.
