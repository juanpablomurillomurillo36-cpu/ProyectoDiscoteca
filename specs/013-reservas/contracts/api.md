# Contrato REST — 013 Reservas

Base `/api/v1`, token obligatorio.

Reserva: `{ id, codigo, cliente: { id, nombreCompleto }, espacio: { id, nombre, tipo }, tipo, fecha, inicio, fin, numeroPersonas, servicios: [{ idServicio, servicio, cantidad, precioUnitario, descuentoPorcentaje, subtotal, descuento, total }], descuentoTotal, totalServicios, estado, estadosSiguientes, origen, observaciones, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `GET /espacios` · `GET /espacios/:id` | `espacios.ver` | `?tipo&estado` | 200 | 404 | HU-81 |
| 2 | `POST /espacios` · `PUT /espacios/:id` | `espacios.gestionar` | `{ nombre, tipo, zona?, capacidad, consumoMinimo? }` | 201 · 200 | 409 nombre; 422 | HU-81 |
| 3 | `PATCH /espacios/:id/estado` | `espacios.gestionar` | `{ estado, confirmar? }` | 200 `{ espacio, reservasFuturas }` | 409 con reservas futuras sin `confirmar` | HU-81 |
| 4 | `GET /espacios/disponibles` | `espacios.ver` o `reservas.propias` | `?fecha&horaInicio&horaFin?&personas?&tipo?` | 200 espacios libres | 422 | HU-82, HU-88 |
| 5 | `POST /reservas` | `reservas.crear` | `{ idCliente \| cliente: {…007}, idEspacio, tipo?, fecha, horaInicio, horaFin?, numeroPersonas, servicios?: [{ idServicio, cantidad? }], observaciones? }` | 201 pendiente | 409 ocupado/capacidad (con sugerencias), espacio o servicio inactivo, cliente inactivo; 422 hora pasada | HU-82 |
| 6 | `GET /reservas` · `/:id` | `reservas.ver` | `?fecha&desde&hasta&tipo&estado&cliente&q (nombre, id o código)&sort(fecha,cliente con -)&page&limit` | 200; sin coincidencias «No se encontraron reservas» | 404 | HU-83 |
| 7 | `PUT /reservas/:id` | `reservas.editar` | `{ fecha?, horaInicio?, horaFin?, numeroPersonas?, idCliente?, idEspacio?, servicios?, observaciones? }` | 200 | 409 no disponible / no editable; 422 | HU-84 |
| 8 | `PATCH /reservas/:id/estado` | `reservas.cambiar_estado` | `{ estado }` | 200 + correo al confirmar o cancelar | 409 transición | HU-85 |
| 9 | `DELETE /reservas/:id` | `reservas.eliminar` | — | 204 | 409 confirmada o cumplida | HU-86 |
| 10 | `GET /reportes/reservas` | `reservas.reporte` | `?periodo&desde&hasta&tipo&cliente&formato=json` | 200 `{ totalReservas, porEstado, porPeriodo[], ocupacionPorEspacio[], ingresosServiciosAdicionales, reservas[] }` | 422 | HU-87 |
| 11 | `GET /clientes/me/reservas` | `reservas.propias` | filtros de #6 | 200 solo propias | 404 sin ficha | HU-88 |
| 12 | `POST /clientes/me/reservas` | `reservas.propias` | `{ idEspacio, fecha, horaInicio, horaFin?, numeroPersonas, servicios?, observaciones? }` | 201 pendiente, origen `cliente` | como #5 | HU-88 |
| 13 | `PATCH /clientes/me/reservas/:id/cancelacion` | `reservas.propias` | — | 200 cancelada | 403 ajena; 409 menos de 2 h / estado | HU-88 |

La cumplida automática no tiene endpoint: ocurre al registrar la entrada (`POST /ingresos`, spec 009).
