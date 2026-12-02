# Data Model: Pedidos

## `pedidos` (Pedido, nueva)

`id_pedido`, `numero` UNIQUE (P-000001), `fecha_hora` (servidor), `id_cliente` FK NULL + `fecha_asociacion_cliente`, `id_espacio` FK NULL, `id_reserva` FK NULL, `ubicacion` VARCHAR(40), `id_empleado` FK (mesero), `metodo_pago_previsto` ENUM(efectivo, tarjeta, transferencia), `total` DECIMAL(14,2), `estado` ENUM(pendiente_confirmacion, en_preparacion, entregado, cancelado, pagado), `origen` ENUM(interno, cliente), `fecha_entrega`, `id_usuario`, `fecha_actualizacion`. Índice (`estado`, `fecha_hora`).

## `detalle_pedido` (PedidoDetalle, nueva)

`id_detalle`, `id_pedido` FK, `id_producto` FK NULL, `id_servicio` FK NULL, `cantidad` (> 0), `precio_unitario`, `subtotal` (generada).

## HistorialPedido → `bitacora`

`entidad='pedido'`: `crear`, `actualizar`, `cambiar_estado` (con nota), `asociar_cliente`.

## Flujo (RN-31)

```
pendiente_confirmacion → en_preparacion → entregado (descuenta existencias) → pagado (venta 017)
          └────────────────┴──→ cancelado (desde en_preparacion solo Administrador)
```
