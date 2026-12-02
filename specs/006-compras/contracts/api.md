# Contrato REST — 006 Compras

Base `/api/v1`, token obligatorio.

Recurso: `{ id, numero, fechaCompra, proveedor: { id, razonSocial }, descripcion, total, estado, estadosSiguientes[], editable, idUsuario, fechaCreacion, fechaActualizacion, productos?: [{ id, idProducto, codigo, producto, cantidad, costoUnitario, subtotal }], adjuntos?, historialEstados?: [{ estadoAnterior, estadoNuevo, comentario, idUsuario, fecha }] }`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /compras` | `compras.crear` | `{ fechaCompra, idProveedor, descripcion, productos: [{ idProducto, cantidad, costoUnitario }] }` | 201 «Compra registrada correctamente» (pendiente) | 422 obligatorios / sin productos «La compra necesita al menos un producto» / cantidad no entera / fecha futura / repetidos; 409 proveedor no activo | HU-33 |
| 2 | `POST /compras/:id/adjuntos` | `compras.crear` | `{ url, nombreArchivo, tamanoBytes }` | 201 | 422 formato o > 5 MB; 404 | HU-33 |
| 3 | `GET /compras` | `compras.ver` | `?q&proveedor (id o nombre)&estado&desde&hasta&sort&page&limit` | 200 lista + meta; sin coincidencias «No se encontraron compras con esos criterios» | 422 | HU-34 |
| 4 | `GET /compras/:id` | `compras.ver` | — | 200 con productos, adjuntos e historial | 404 | HU-34 |
| 5 | `PUT /compras/:id` | `compras.editar` | `{ fechaCompra?, idProveedor?, descripcion?, productos? }` | 200 «Compra actualizada correctamente» | 409 no editable / fecha fuera de pendiente; 403 fecha por Empleado; 422 | HU-35 |
| 6 | `PATCH /compras/:id/estado` | `compras.cambiar_estado` | `{ estado, comentario }` | 200; `recibida` suma existencias | 409 transición inválida (lista estados válidos) / anular recibida; 422 | HU-36 |
| 7 | `GET /reportes/compras` | `compras.reporte` | `?periodo&desde&hasta&proveedor&estado&formato=json` | 200 `{ periodo, totalComprado, numeroCompras, porPeriodo[], compras[] }` | 422 | HU-37 |
