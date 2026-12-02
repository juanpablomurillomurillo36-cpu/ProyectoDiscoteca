# Contrato REST — 008 Clientes VIP

Base `/api/v1`, token obligatorio.

ClienteVip: `{ id, idCliente, cliente: { id, nombreCompleto, numeroDocumento, correo, telefono, estado }, nivel: { id, nombre }, beneficios: { esVip, nivel, descuentoReservas, descuentoConsumo, multiplicadorPuntos, accesoPrioritario, descripcion }, fechaInicio, fechaFin, estado, motivoEstado, observaciones, fechaCreacion, fechaActualizacion }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /clientes-vip` | `clientes_vip.crear` | `{ idCliente \| cliente: {…datos de cliente 007}, idNivel, fechaInicio, fechaFin?, observaciones? }` | 201 «Cliente VIP registrado correctamente» | 409 ya es VIP / cliente inactivo; 422 nivel inactivo, fechas, validaciones de cliente | HU-49 |
| 2 | `POST /clientes-vip/:id/adjuntos` | `clientes_vip.crear` | `{ url, nombreArchivo, tamanoBytes }` | 201 | 422; 404 | HU-49 |
| 3 | `GET /clientes-vip` | `clientes_vip.ver` | `?q&nivel&estado&page&limit` | 200 | 422 | HU-50 |
| 4 | `GET /clientes-vip/:id` | `clientes_vip.ver` | — | 200 + `adjuntos`, `interacciones: { ingresos, reservas, compras }`, `historial` | 404 | HU-50 |
| 5 | `PUT /clientes-vip/:id` | `clientes_vip.editar` | `{ idNivel?, fechaInicio?, fechaFin?, observaciones?, cliente?: {…campos editables de 007} }` | 200 | 422; 409 | HU-51 |
| 6 | `PATCH /clientes-vip/:id/estado` | `clientes_vip.cambiar_estado` | `{ estado, motivo (obligatorio al inactivar) }` | 200 | 422; 409 | HU-52 |
| 7 | `GET /reportes/clientes-vip` | `clientes_vip.reporte` | `?desde&hasta&nivel&estado&formato=json` | 200 `{ total, activos, inactivos, porNivel[], clientesVip[] }` | 422 | HU-53 |
| 8 | `GET /niveles-vip` · `GET /niveles-vip/:id` | `clientes_vip.ver` | `?estado` | 200 | 404 | HU-54 |
| 9 | `POST /niveles-vip` | `niveles_vip.gestionar` | `{ nombre, descuentoReservas, descuentoConsumo, multiplicadorPuntos, accesoPrioritario, beneficios? }` | 201 | 409; 422 | HU-54 |
| 10 | `PUT /niveles-vip/:id` | `niveles_vip.gestionar` | campos de #9 | 200 | 409; 422 | HU-54 |
| 11 | `PATCH /niveles-vip/:id/estado` | `niveles_vip.gestionar` | `{ estado }` | 200 | 409 con VIP activos | HU-54 |
