# Implementation Plan: Pedidos

**Branch**: `016-pedidos` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

## Summary

Pedidos de consumo en el local (HU-111 a HU-116): registro con mesero, ubicación, productos o servicios y método de pago previsto; validación de existencia; edición antes de entregar; flujo RN-31 con descuento de existencias al entregar (RN-32, SC-002); asociación de cliente por id o QR; reporte. Pre-pedidos del cliente ligados a una reserva propia confirmada (HU-117 a HU-119). `pedidoService.marcarPagado()` lo usa ventas (017).

## Constitution Check

| Principio | Cumplimiento | Estado |
|---|---|---|
| I | HU-111..119, FR-001..012, RN-31, RN-32 | ✅ |
| II | `Pedido`, `DetallePedido`; `pedido.service`, `pedido.controller`, `pedido.routes`, `/clientes/me/pedidos` | ✅ |
| III | `pedidos.*` (Empleado sin cancelar en preparación: lo exige el rol Administrador), `pedidos.propios` (Cliente) | ✅ |
| IV | Entrega = movimientos de inventario + estado + bitácora en una transacción con `FOR UPDATE` | ✅ |
| V | Frontend diferido | ⚠️ |
| VI | `tests/pedidos.test.js` | ✅ |
| VII | Sin dependencias nuevas | ✅ |

## Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D1 | Tablas nuevas `pedidos` y `detalle_pedido` (línea = producto o servicio, nunca ambos) | No existían en el modelo físico |
| D2 | `numero` = `P-` + id con 6 dígitos | FR-001 |
| D3 | Al agregar: producto activo con existencia suficiente (409 con la disponible); al entregar se vuelve a validar con el producto bloqueado (caso límite) | FR-002 |
| D4 | Precios tomados del catálogo (productos y servicios), nunca del cliente | Integridad |
| D5 | `pagado` solo por la venta (017); un `PATCH` manual a pagado → 409 | RN-31 |
| D6 | Alcohol: si el pedido tiene cliente sin mayoría de edad verificable → 409 | RN-32 / RNF-SAF-01 |
| D7 | `fecha_entrega` permite el tiempo promedio de entrega del reporte | FR-008 |
| D8 | Pre-pedido: reserva del cliente en `confirmada`; ubicación = espacio de la reserva; notificación al cliente; edición solo en `pendiente_confirmacion` | FR-009, FR-011 |
| D9 | Cancelar una reserva (013) cancela sus pre-pedidos abiertos en la misma transacción | Caso límite |
| D10 | TBD-09: sin domicilios | Supuesto del SRS |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-008) | Decisión del equipo | — |
