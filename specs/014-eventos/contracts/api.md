# Contrato REST — 014 Eventos y fichas técnicas

Base `/api/v1`, token obligatorio.

Evento: `{ id, codigo, nombre, tipo, descripcion, ubicacion, inicio, fin, capacidadMaxima, imagenUrl, idCliente, cliente, tematica, estado, estadosSiguientes, motivoCancelacion, fechaCreacion, fechaActualizacion }`; el detalle agrega `adjuntos`, `fichaTecnica`, `asistentes: { total, clientes }`.
Ficha: `{ id, evento, tematica: { id, nombre }, franjaInicio, franjaFin, franjaHoraria, cantidadInvitados, observaciones, estado, servicios: [{ idServicio, servicio, cantidad, registrado }], serviciosPendientes }`; el detalle agrega `historial`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /eventos` | `eventos.crear` | `{ nombre, tipo, descripcion?, ubicacion?, inicio, fin, capacidadMaxima, imagenUrl?, imagenTamanoBytes?, idCliente?, estado? (solicitado|programado) }` | 201 | 422 (fin, aforo, imagen, cliente en fiesta privada); 409 cliente inactivo | HU-89 |
| 2 | `POST /eventos/:id/adjuntos` | `eventos.crear` | `{ url, nombreArchivo, tamanoBytes }` | 201 | 422 formato / > 10 MB | HU-89 |
| 3 | `GET /eventos` · `/:id` | `eventos.ver` | `?q&tipo&estado&fecha&desde&hasta&page&limit` | 200 | 404 | HU-90 |
| 4 | `PUT /eventos/:id` | `eventos.editar` | campos de #1 (sin `codigo`) | 200 | 422 código; 409 no editable / en curso | HU-91 |
| 5 | `PATCH /eventos/:id/estado` | `eventos.cambiar_estado` | `{ estado, motivo (obligatorio al cancelar) }` | 200 + `notificados[]` | 409 transición; 422 | HU-92 |
| 6 | `DELETE /eventos/:id` | `eventos.cambiar_estado` | `{ motivo }` o `?motivo` | 204 (cancelación lógica) | 422; 409 | HU-92 |
| 7 | `GET /eventos/:id/asistentes` | `eventos.ver` | — | 200 `[{ idCliente, nombreCompleto, numeroDocumento, horaIngreso }]` | 404 | HU-93 |
| 8 | `GET /reportes/eventos` | `eventos.reporte` | `?desde&hasta&tipo&estado&formato=json` | 200 `{ generadoEn, total, porTipo, porTematica, porEstado, eventos[] }` | 422 | HU-93 |
| 9 | `GET /tematicas` · `POST /tematicas` | `fichas_tecnicas.ver` · `.crear` | `{ nombre }` | 200 · 201 | 409 | HU-94 |
| 10 | `POST /fichas-tecnicas` | `fichas_tecnicas.crear` | `{ idEvento, idTematica \| tematica, franjaInicio, franjaFin, cantidadInvitados, observaciones?, servicios: [{ idServicio, cantidad }] }` | 201 pendiente | 409 ya tiene ficha / evento cerrado / servicio inactivo; 422 franja, invitados, sin servicios | HU-94 |
| 11 | `GET /fichas-tecnicas` · `/:id` | `fichas_tecnicas.ver` | `?q&evento&tematica&estado&desde&hasta&page&limit` | 200 | 404 | HU-95 |
| 12 | `PUT /fichas-tecnicas/:id` | `fichas_tecnicas.editar` | campos de #10 (sin `idEvento`) | 200 | 409 no editable; 422 | HU-96 |
| 13 | `PATCH /fichas-tecnicas/:id/estado` | `fichas_tecnicas.cambiar_estado` | `{ estado, nota? }` | 200 | 409 transición / servicios pendientes (detalles) | HU-97 |
| 14 | `PATCH /fichas-tecnicas/:id/servicios/:idServicio` | `fichas_tecnicas.editar` | `{ registrado: bool }` | 200 | 404; 409 | HU-97 |
| 15 | `DELETE /fichas-tecnicas/:id` | `fichas_tecnicas.cambiar_estado` | — | 204 (cancelación lógica) | 409 | HU-97 |
| 16 | `GET /reportes/fichas-tecnicas` | `fichas_tecnicas.reporte` | `?desde&hasta&formato=json` | 200 `{ generadoEn, total, porTematica: [{ tematica, eventos, detalle[] }] }` | 422 | HU-98 |
