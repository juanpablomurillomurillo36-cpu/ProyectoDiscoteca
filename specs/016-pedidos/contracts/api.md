# Contrato REST — 016 Pedidos

Base `/api/v1`, token obligatorio.

Pedido: `{ id, numero, fechaHora, cliente, idEspacio, idReserva, ubicacion, mesero, metodoPagoPrevisto, items: [{ tipo, idProducto, idServicio, nombre, cantidad, precioUnitario, subtotal }], total, estado, estadosSiguientes, origen, fechaEntrega, fechaActualizacion }`; el detalle agrega `historial`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /pedidos` | `pedidos.crear` | `{ ubicacion, idEmpleado, idEspacio?, idCliente?, metodoPagoPrevisto, items: [{ idProducto \| idServicio, cantidad }] }` | 201 pendiente_confirmacion | 409 sin existencia / inactivo / alcohol a menor; 422 | HU-111 |
| 2 | `GET /pedidos` · `/:id` | `pedidos.ver` | `?q (número o cliente)&estado&cliente&ubicacion&desde&hasta&page&limit` | 200 | 404 | HU-112 |
| 3 | `PUT /pedidos/:id` | `pedidos.editar` | `{ ubicacion?, idEspacio?, metodoPagoPrevisto?, items? }` | 200 | 409 no editable / existencia; 422 | HU-113 |
| 4 | `PATCH /pedidos/:id/estado` | `pedidos.cambiar_estado` | `{ estado, nota? }` | 200 | 409 transición / existencia al entregar / pagado manual; 403 cancelar en preparación sin ser Administrador | HU-114 |
| 5 | `PATCH /pedidos/:id/cliente` | `pedidos.editar` | `{ idCliente }` o `{ token }` (QR) | 200 | 409 cliente inactivo / alcohol; 422 inexistente | HU-115 |
| 6 | `GET /reportes/pedidos` | `pedidos.reporte` | `?desde&hasta&estado&cliente&producto&formato=json` | 200 `{ totalPedidos, porEstado, totalVendido, productosMasPedidos[], tiempoPromedioEntregaMinutos }` | 422 | HU-116 |
| 7 | `POST /clientes/me/pedidos` | `pedidos.propios` | `{ idReserva, metodoPagoPrevisto, items }` | 201 + notificación | 409 sin reserva confirmada propia | HU-117 |
| 8 | `GET /clientes/me/pedidos` · `/:id` | `pedidos.propios` | `?q&desde&hasta` | 200 solo propios | 403 ajeno | HU-118 |
| 9 | `PUT /clientes/me/pedidos/:id` | `pedidos.propios` | `{ items?, metodoPagoPrevisto? }` | 200 + notificación | 409 ya en preparación; 403 | HU-119 |
