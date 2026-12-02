# Research: Pedidos

Fase 0 de `/speckit.plan` para `specs/016-pedidos`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Tablas nuevas `pedidos` y `detalle_pedido` (línea = producto o servicio, nunca ambos)

- **Decision**: Tablas nuevas `pedidos` y `detalle_pedido` (línea = producto o servicio, nunca ambos)
- **Rationale**: No existían en el modelo físico

## R2. `numero` = `P-` + id con 6 dígitos

- **Decision**: `numero` = `P-` + id con 6 dígitos
- **Rationale**: FR-001

## R3. Al agregar: producto activo con existencia suficiente (409 con la disponible); al entregar…

- **Decision**: Al agregar: producto activo con existencia suficiente (409 con la disponible); al entregar se vuelve a validar con el producto bloqueado (caso límite)
- **Rationale**: FR-002

## R4. Precios tomados del catálogo (productos y servicios), nunca del cliente

- **Decision**: Precios tomados del catálogo (productos y servicios), nunca del cliente
- **Rationale**: Integridad

## R5. `pagado` solo por la venta (017); un `PATCH` manual a pagado → 409

- **Decision**: `pagado` solo por la venta (017); un `PATCH` manual a pagado → 409
- **Rationale**: RN-31

## R6. Alcohol: si el pedido tiene cliente sin mayoría de edad verificable → 409

- **Decision**: Alcohol: si el pedido tiene cliente sin mayoría de edad verificable → 409
- **Rationale**: RN-32 / RNF-SAF-01

## R7. `fecha_entrega` permite el tiempo promedio de entrega del reporte

- **Decision**: `fecha_entrega` permite el tiempo promedio de entrega del reporte
- **Rationale**: FR-008

## R8. Pre-pedido: reserva del cliente en `confirmada`; ubicación = espacio de la reserva; notifi…

- **Decision**: Pre-pedido: reserva del cliente en `confirmada`; ubicación = espacio de la reserva; notificación al cliente; edición solo en `pendiente_confirmacion`
- **Rationale**: FR-009, FR-011

## R9. Cancelar una reserva (013) cancela sus pre-pedidos abiertos en la misma transacción

- **Decision**: Cancelar una reserva (013) cancela sus pre-pedidos abiertos en la misma transacción
- **Rationale**: Caso límite

## R10. TBD-09: sin domicilios

- **Decision**: TBD-09: sin domicilios
- **Rationale**: Supuesto del SRS

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-008) | Decisión del equipo | — |
