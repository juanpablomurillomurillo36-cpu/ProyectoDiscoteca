# Contrato REST — 012 Agenda de empleados

Base `/api/v1`, token obligatorio. Sin `agenda_empleados.todas` el usuario actúa solo sobre su propio empleado (RN-20, 403 si no).

Actividad: `{ id, empleado: { id, nombreCompleto }, servicio: { id, nombre } | null, idEvento, idAgendaEvento, titulo, descripcion, inicio, fin, horas, cruzaMedianoche, estado, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /agenda-empleados` | `agenda_empleados.programar` | `{ idEmpleado (opcional para el propio), idServicio?, titulo, descripcion?, inicio, fin }` | 201 «Actividad programada correctamente» | 409 cruce / empleado o servicio inactivo; 403 agenda ajena; 422 fin ≤ inicio, > 24 h | HU-76 |
| 2 | `GET /agenda-empleados` | `agenda_empleados.ver` | `?vista=dia|semana|mes|lista&fecha&desde&hasta&empleado&servicio&estado&q&page&limit (100 por defecto)` | 200; vacío «No hay actividades programadas para esos criterios» | 422 | HU-77 |
| 3 | `GET /agenda-empleados/:id` | `agenda_empleados.ver` | — | 200 | 403; 404 | HU-77 |
| 4 | `PUT /agenda-empleados/:id` | `agenda_empleados.programar` | `{ titulo?, descripcion?, inicio?, fin?, idServicio? }` | 200 | 409 cruce / no pendiente; 422 | HU-78 |
| 5 | `PATCH /agenda-empleados/:id/estado` | `agenda_empleados.programar` | `{ estado: completada|cancelada }` | 200 | 409 transición | HU-79 |
| 6 | `GET /reportes/agenda-empleados` | `agenda_empleados.reporte` | `?desde&hasta&empleado&servicio&estado&formato=json` | 200 `{ total, horasPorEmpleado: [{ idEmpleado, empleado, actividades, horasProgramadas }], actividades[] }` | 422 | HU-80 |
