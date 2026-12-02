# Contrato REST — 010 Servicios

Base `/api/v1`, token obligatorio. Recurso: `{ id, nombre, descripcion, categoria, precio, imagenUrl, imagenes[], estado, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /servicios` | `servicios.crear` | `{ nombre, descripcion?, categoria, precio, imagenUrl?, imagenTamanoBytes? }` | 201 «Servicio registrado correctamente» | 409 nombre; 422 | HU-62 |
| 2 | `GET /servicios` | `servicios.ver` | `?q&categoria&estado&sort(nombre,precio con -)&page&limit` | 200; sin coincidencias «No se encontraron servicios» | 422 | HU-63 |
| 3 | `GET /servicios/:id` | `servicios.ver` | — | 200 | 404 | HU-63 |
| 4 | `PUT /servicios/:id` · `PATCH /servicios/:id` | `servicios.editar` | cualquier campo de #1 | 200 «Servicio actualizado correctamente» | 409; 422 | HU-64 |
| 5 | `PATCH /servicios/:id/estado` | `servicios.cambiar_estado` | `{ estado }` | 200 | 409 mismo estado | HU-65 |
| 6 | `GET /reportes/servicios` | `servicios.reporte` | `?desde&hasta&categoria&estado&servicio&formato=json` | 200 `{ totalSolicitudes, totalIngresos, servicios: [{ id, nombre, categoria, estado, precio, solicitudes: { reservas, eventos, ventas, total }, ingresosGenerados }] }` | 422 | HU-66 |
