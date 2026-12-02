# Data Model: Agenda de eventos

## `agenda_eventos` (ActividadEvento, existente + cambios)

| Columna | Spec / API | Nota |
|---|---|---|
| id_agenda_evento | id_actividad → id | |
| id_evento FK | evento | no cancelado ni finalizado (RN-28) |
| **titulo** VARCHAR(80), **tipo** ENUM(reunion, montaje, plazo, presentacion, otro), **ubicacion** | | nuevos |
| descripcion VARCHAR(500) | descripcion | antes 250 |
| fecha + hora | inicio | |
| **hora_fin** | fin | día siguiente si ≤ hora |
| estado ENUM(programada, **en_progreso**, completada, cancelada) | pendiente/en progreso/completado/cancelado | RN-29 |
| **id_usuario_actualiza**, **fecha_creacion**, **fecha_actualizacion** | | |

## ActividadEmpleado → `agenda_empleado.id_agenda_evento` (012)

## `agenda_evento_servicio` (ActividadServicio, nueva)

PK (`id_agenda_evento`, `id_servicio`).

## `config_recordatorios` (nueva)

`tipo` PK, `horas_antelacion` (24 por defecto; semilla: reunión 48), `plantilla`, `fecha_actualizacion`.

## `notificaciones_evento` (NotificacionEvento, nueva)

`id_notificacion`, `id_agenda_evento`, `destinatario`, `canal`, `programada_para`, `enviada_en`, `estado` ENUM(pendiente, enviada, fallida), `error`. UNIQUE (`id_agenda_evento`, `destinatario`).

## `evento_servicios` (nueva)

PK (`id_evento`, `id_servicio`), `cantidad`, `precio_unitario` (vigente al pedir). Servicios que el cliente pide para su fiesta privada.
