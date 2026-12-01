# Contrato REST — 015 Agenda de eventos

Base `/api/v1`. Token obligatorio salvo `GET /cartelera`.

Actividad: `{ id, evento: { id, nombre }, titulo, tipo, descripcion, ubicacion, inicio, fin, estado, empleados: [{ idEmpleado, nombreCompleto, correo, idAgendaEmpleado }], servicios: [{ idServicio, nombre }], idUsuarioActualiza, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /agenda-eventos` | `agenda_eventos.programar` | `{ idEvento, titulo, tipo, descripcion?, ubicacion?, inicio, fin }` | 201 pendiente | 422; 409 evento cancelado/finalizado | HU-99 |
| 2 | `GET /agenda-eventos` · `/:id` | `agenda_eventos.ver` | `?evento&empleado&servicio&estado&desde&hasta&q&page&limit` | 200 | 404 | HU-100 |
| 3 | `PUT /agenda-eventos/:id` | `agenda_eventos.programar` | campos de #1 (+ `empleados`, `servicios` opcionales) | 200; mueve los turnos de los empleados | 422; 409 cruce / no editable | HU-101 |
| 4 | `PATCH /agenda-eventos/:id/estado` | `agenda_eventos.programar` | `{ estado: en_progreso|completada|cancelada }` | 200 | 409 transición | HU-102 |
| 5 | `PUT /agenda-eventos/:id/asignaciones` | `agenda_eventos.asignar` | `{ empleados?: [id], servicios?: [id] }` | 200 | 409 cruce / inactivo; 422 | HU-103 |
| 6 | `GET /reportes/agenda-eventos` | `agenda_eventos.reporte` | `?agrupar=empleado|servicio|fecha|estado&evento&desde&hasta&estado&formato=json` | 200 `{ agrupar, total, grupos: [{ grupo, total, actividades[] }] }` | 422 | HU-104 |
| 7 | `GET /configuracion/recordatorios-eventos` · `PUT` | `recordatorios.configurar` | `{ tipos: [{ tipo, horasAntelacion, plantilla? }] }` | 200 | 422; 403 | HU-105 |
| 8 | `GET /agenda-eventos/:id/notificaciones` | `agenda_eventos.ver` | — | 200 `[{ destinatario, canal, programadaPara, enviadaEn, estado, error }]` | 404 | HU-105 |
| 9 | `GET /cartelera` | pública | `?desde&hasta` | 200 eventos temáticos programados `{ id, nombre, inicio, fin, imagenUrl, descripcion, tematica, ubicacion }` | 422 | HU-107 |
| 10 | `POST /clientes/me/eventos` | `eventos.propios` | `{ nombre, inicio, fin, descripcion?, invitados, servicios?: [{ idServicio, cantidad? }] }` | 201 solicitado | 422 fecha pasada / fin | HU-106 |
| 11 | `GET /clientes/me/eventos` · `/:id` | `eventos.propios` | — | 200; detalle con servicios, `valorEstimado`, `empleadosAsignados`, `historial` | 403 ajena | HU-107, HU-109 |
| 12 | `PUT /clientes/me/eventos/:id` | `eventos.propios` | `{ nombre?, inicio?, fin?, descripcion?, invitados?, servicios? }` | 200 | 409 no solicitada; 403 | HU-108 |
| 13 | `PUT /clientes/me/eventos/:id/servicios` | `eventos.propios` | `{ servicios: [...] }` | 200 | 409; 403 | HU-110 |
| 14 | `PATCH /clientes/me/eventos/:id/cancelacion` | `eventos.propios` | — | 200 cancelado | 409; 403 | HU-109 |

La aprobación o el rechazo se hacen con `PATCH /eventos/:id/estado` (014) y notifican al cliente (FR-011).
