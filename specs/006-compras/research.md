# Research: Compras

Fase 0 de `/speckit.plan` para `specs/006-compras`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. `compras.estado` pasa a `('pendiente','aprobada','pagada','recibida','anulada')`; `confirm…

- **Decision**: `compras.estado` pasa a `('pendiente','aprobada','pagada','recibida','anulada')`; `confirmada` desaparece (no tenía datos)
- **Rationale**: RN-10

## R2. `numero` = `C-` + id con 6 dígitos, asignado en la misma transacción

- **Decision**: `numero` = `C-` + id con 6 dígitos, asignado en la misma transacción
- **Rationale**: FR-001 «consecutivo» sin tabla de secuencias

## R3. `fecha_compra` sigue siendo DATETIME (se guarda a las 00:00) y la API expone `AAAA-MM-DD`

- **Decision**: `fecha_compra` sigue siendo DATETIME (se guarda a las 00:00) y la API expone `AAAA-MM-DD`
- **Rationale**: Mínimo cambio

## R4. `detalle_compras.precio_unitario` = `costoUnitario`; `subtotal` sigue siendo columna gener…

- **Decision**: `detalle_compras.precio_unitario` = `costoUnitario`; `subtotal` sigue siendo columna generada; editar productos reemplaza el detalle
- **Rationale**: Mínimo cambio

## R5. HistorialEstadoCompra = bitácora (`cambiar_estado` con `comentario`); el comentario es obl…

- **Decision**: HistorialEstadoCompra = bitácora (`cambiar_estado` con `comentario`); el comentario es obligatorio (3–200) en todo cambio
- **Rationale**: HU-36 «con un comentario»

## R6. Transición inválida → 409 con la lista de estados válidos; el recurso trae `estadosSiguien…

- **Decision**: Transición inválida → 409 con la lista de estados válidos; el recurso trae `estadosSiguientes` para que el frontend ofrezca solo esos
- **Rationale**: HU-36 esc. 2

## R7. Empleado que cambia la fecha → 403; Administrador con compra no pendiente → 409

- **Decision**: Empleado que cambia la fecha → 403; Administrador con compra no pendiente → 409
- **Rationale**: RN-11 / FR-005

## R8. Anular una recibida → 409 «…corrija las existencias con un ajuste.»

- **Decision**: Anular una recibida → 409 «…corrija las existencias con un ajuste.»
- **Rationale**: Caso límite

## R9. Costo promedio ponderado; si el producto no tenía costo (0) toma el de la compra

- **Decision**: Costo promedio ponderado; si el producto no tenía costo (0) toma el de la compra
- **Rationale**: FR-007

## R10. Reporte: `?periodo=diario\

- **Decision**: Reporte: `?periodo=diario\
- **Rationale**: semanal\

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Adjuntos como referencia (FR-002) y reporte JSON (FR-008) | Decisión del equipo: solo JSON | — |
