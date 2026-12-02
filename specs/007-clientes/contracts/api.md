# Contrato REST — 007 Clientes

Base `/api/v1`. Token obligatorio salvo `POST /auth/registro`.

Cliente: `{ id, idUsuario, tieneCuenta, tipoDocumento, numeroDocumento, primerNombre, segundoNombre, primerApellido, segundoApellido, nombreCompleto, fechaNacimiento, correo, telefono, direccion, ciudad, genero, categoria: { id, nombre }, esVip, aceptaDatos, aceptaPromociones, saldoPuntos, estado, fechaCreacion, fechaActualizacion }`. El detalle agrega `qr`, `ultimosIngresos[]` e `historial[]`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /categorias-clientes` | `categorias_clientes.crear` | `{ nombre, descripcion? }` | 201 | 409 nombre | HU-38 |
| 2 | `GET /categorias-clientes` | `categorias_clientes.ver` | `?q&estado&sort(nombre,fechaCreacion)&page&limit` | 200 con `totalClientes` | 422 | HU-39 |
| 3 | `GET /categorias-clientes/:id` | `categorias_clientes.ver` | — | 200 | 404 | HU-39 |
| 4 | `PUT /categorias-clientes/:id` | `categorias_clientes.editar` | `{ nombre?, descripcion? }` | 200 | 409; 422 | HU-40 |
| 5 | `PATCH /categorias-clientes/:id/estado` · `DELETE /categorias-clientes/:id` | `categorias_clientes.cambiar_estado` | `{ estado }` · — | 200 · 204 | 409 mismo estado | HU-41 |
| 6 | `POST /clientes` | `clientes.crear` | `{ primerNombre, primerApellido, tipoDocumento?, numeroDocumento, fechaNacimiento, telefono?, correo?, direccion?, ciudad?, genero?, idCategoria, aceptaDatos: true, aceptaPromociones? }` | 201 detalle con `qr` | 422 menor de edad / sin autorización / categoría inactiva; 409 documento o correo | HU-42 |
| 7 | `GET /clientes` | `clientes.ver` | `?q&categoria&vip&estado&sort&page&limit` | 200 | 422 | HU-43 |
| 8 | `GET /clientes/:id` | `clientes.ver` | — | 200 detalle | 404 | HU-43 |
| 9 | `PUT /clientes/:id` | `clientes.editar` | campos de #6 (sin `aceptaDatos`) | 200 | 409; 422 | HU-44 |
| 10 | `PATCH /clientes/:id/estado` · `DELETE /clientes/:id` | `clientes.cambiar_estado` | `{ estado }` · — | 200 · 204 | 409 | HU-45 |
| 11 | `GET /reportes/clientes` | `clientes.reporte` | `?estado&categoria&vip&desde&hasta&nombre&formato=json` | 200 `{ total, totalesPorCategoria[], clientes[] }` | 422 | HU-46 |
| 12 | `POST /auth/registro` | pública | campos de #6 sin `idCategoria` + `correo` (obligatorio) + `contrasena` | 201 `{ cliente, qr, vinculada, sesion: { token, tipo, pantallaInicial } }` | 409 ya tiene cuenta / correo; 422 | HU-47 |
| 13 | `GET /clientes/me` | `clientes.perfil` | — | 200 detalle propio | 404 sin ficha | HU-48 |
| 14 | `PUT /clientes/me` | `clientes.perfil` | `{ direccion?, telefono?, correo?, ciudad?, genero?, aceptaPromociones? }` | 200 «Perfil actualizado» | 422 si envía documento o fecha de nacimiento | HU-48 |
| 15 | `GET /clientes/me/qr` | `clientes.perfil` | — | 200 `{ cliente, qr: { token, contenido, estado, generadoEn } }` | 404 | HU-48 |
