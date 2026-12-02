# Data Model: Ventas

## `ventas` (Venta, existente + columnas)

`id_venta`, `comprobante_no` (V-000001), `fecha_venta` (servidor), `id_cliente` FK **NULL** (consumidor final), `id_pedido` FK NULL, `id_usuario` FK (cajero), `metodo_pago` ENUM(efectivo, tarjeta, transferencia, **mixto**), `subtotal`, `descuento`, `impuesto` (0: precios con impuestos incluidos), `total`, `puntos`, `estado` ENUM(pendiente, pagada, anulada), `motivo_anulacion`, `existencias_descontadas` TINYINT, `fecha_actualizacion`.

## `detalle_ventas` (DetalleVenta, existente + columnas)

`id_detalle_venta`, `id_venta` FK, `id_producto` FK **NULL**, `id_servicio` NULL, `cantidad` (> 0), `precio_unitario`, `subtotal` (generada), `descuento` (monto: VIP + manual). Total de la línea = subtotal − descuento.

## HistorialVenta → `bitacora`

`entidad='venta'`: `crear`, `cambiar_estado`, `anular` (con motivo), `enviar_comprobante`.

## Flujo (RN-34, RN-35)

```
pendiente ──→ pagada (descuenta existencias si aún no, otorga puntos) ──→ anulada (solo Administrador, motivo; devuelve existencias, revierte puntos)
    └──────────────────────────────────────────────────────────────────→ anulada (motivo)
```
