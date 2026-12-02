# Contrato REST — 017 Ventas

Base `/api/v1`, token obligatorio.

Venta: `{ id, numeroComprobante, fechaHora, cliente: { id, nombreCompleto }, idPedido, idUsuario, metodoPago, items: [{ tipo, idProducto, idServicio, nombre, cantidad, precioUnitario, subtotal, descuento, total }], subtotal, descuento, impuesto, total, puntosOtorgados, estado, estadosSiguientes, motivoAnulacion, fechaActualizacion }`. El detalle agrega `historial`.

| # | Método y ruta | Permiso | Cuerpo / query | Éxito | Errores | HU |
|---|---|---|---|---|---|---|
| 1 | `POST /ventas` | `ventas.crear` | `{ metodoPago, items: [{ idProducto \| idServicio, cantidad, descuento? }], idCliente? \| token?, estado? (pagada\|pendiente) }` | 201 con `Location` | 409 sin existencia, inactivo o alcohol a menor; 422 sin ítems, descuento mayor, total 0 o QR inválido | HU-120 |
| 2 | `POST /pedidos/:id/cobro` | `ventas.crear` | `{ metodoPago }` | 201 venta pagada; `meta.advertencias: [{ minimo, consumido, diferencia, mensaje }]` | 409 pedido no entregado; 404 | HU-121 |
| 3 | `GET /ventas` · `/:id` | `ventas.ver` | `?q (número o cliente)&desde&hasta&cliente&producto&estado&metodo&sort (fecha, total, numero, con - para descendente)&page&limit&formato=json` | 200 | 404; 422 | HU-122 |
| 4 | `PATCH /ventas/:id/estado` | `ventas.cambiar_estado` | `{ estado, motivo? }` (motivo obligatorio para anular) | 200 | 409 transición; 403 anular una pagada sin ser Administrador; 422 | HU-123 |
| 5 | `GET /ventas/:id/comprobante` | `ventas.ver` | — | 200 `{ empresa, numeroComprobante, fechaHora, cliente, metodoPago, items[], subtotal, descuento, impuesto, total, puntosOtorgados, nota }` | 409 no pagada | HU-124 |
| 6 | `POST /ventas/comprobantes` | `ventas.ver` | `{ ids: [] }` | 200 lista de comprobantes | 409 si alguna no está pagada; 404 | HU-124 |
| 7 | `POST /ventas/:id/comprobante/envio` | `ventas.ver` | — | 200 `{ numeroComprobante, enviadoA }` | 409 sin cliente con correo o no pagada | HU-124 |
| 8 | `GET /reportes/ventas` | `ventas.reporte` | `?periodo (diario\|semanal\|mensual\|anual)&desde&hasta&cliente&producto&metodo&formato=json` | 200 `{ totalVendido, cantidadVentas, ticketPromedio, totalDescuentos, porPeriodo[], porMetodoPago, productosMasVendidos[] }` | 422 | HU-125 |
