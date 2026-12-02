# Implementation Plan: Ventas

**Branch**: `017-ventas` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Ventas de caja y barra (HU-120 a HU-125). Las ventas se registran con o sin cliente, con productos o servicios, con el descuento VIP de consumo aplicado automáticamente y todos los totales calculados en el servidor. Un pedido entregado se cobra como una venta pagada y se avisa cuando no se alcanza el consumo mínimo de la reserva. Las ventas se consultan con filtros y orden, y su estado sigue RN-35: pendiente → pagada → anulada, y solo el Administrador anula una venta pagada. Hay un comprobante interno en JSON, un lote de comprobantes, el envío del comprobante al cliente y un reporte por periodo. Para la 019, los ganchos `suscribirPago` y `suscribirAnulacion` corren en la misma transacción de la venta.

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-120..125, FR-001..012, RN-33..35 | ✅ |
| II | `Venta`, `DetalleVenta`; `venta.service`, `venta.controller`, `venta.routes`; `POST /pedidos/:id/cobro`; `GET /reportes/ventas` | ✅ |
| III | `ventas.crear/ver/cambiar_estado/reporte` (Empleado y Administrador); anular una venta pagada exige el rol Administrador | ✅ |
| IV | Venta, detalle, existencias, puntos, pedido y bitácora quedan en una transacción con `FOR UPDATE` | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/ventas.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Se conservan las tablas `ventas` y `detalle_ventas`. Se agregan: cliente opcional, `id_pedido`, `id_usuario`, el desglose de totales, el motivo de anulación y `existencias_descontadas`. El detalle admite un producto o un servicio y lleva un descuento en monto | FR-001, RN-33 |
| D2 | `comprobante_no` es `V-` seguido del id con 6 dígitos: consecutivo y nunca se reutiliza | RN-33 |
| D3 | Precios del catálogo. El descuento de cada línea es el % VIP de consumo (`vipService.beneficiosDe`) más un descuento manual en monto, que no puede superar el subtotal (422). El total debe ser mayor que 0 | FR-002 |
| D4 | El `estado` de la venta es `pagada` por defecto; también se acepta `pendiente`. La venta pendiente no descuenta existencias hasta quedar pagada | FR-003, RN-34 |
| D5 | `existencias_descontadas` evita descontar dos veces, porque el pedido ya descontó al entregar. Al anular una venta pagada se devuelven las existencias con movimientos `anulacion` | RN-34 |
| D6 | Puntos: los suscriptores de `suscribirPago` devuelven los puntos y se guardan en `ventas.puntos`. Los de `suscribirAnulacion` los revierten. Ambos corren en la misma transacción | FR-003, FR-008 |
| D7 | Cobro de un pedido: solo si está `entregado`. Copia sus líneas y precios, aplica el VIP del cliente del pedido y lo pasa a `pagado` con `pedidoService.marcarPagado`. La advertencia de consumo mínimo va en `meta.advertencias` y no impide el cobro | FR-004, FR-005 |
| D8 | El consumo mínimo es el del espacio de la reserva del pedido, comparado con la suma de las ventas pagadas de los pedidos de esa reserva | FR-005 |
| D9 | FR-012 (TBD-03): precios con impuestos incluidos, `impuesto` = 0 y comprobante interno sin factura electrónica DIAN. La nota va en el comprobante | Decisión del equipo |
| D10 | El comprobante se entrega en JSON (la impresión queda para el frontend) y solo para ventas pagadas (409). Se envía por `notificador`, que en la 018 usa Telegram y, si no hay, el correo | FR-009, FR-010 |
| D11 | El reporte cuenta solo ventas pagadas: total, cantidad, ticket promedio, descuentos, totales por periodo y por método, y los 10 productos más vendidos | FR-011 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Listado, comprobante y reporte solo en JSON (FR-006, FR-009, FR-011) | Decisión del equipo | — |
