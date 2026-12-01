# Research: Productos y existencias

Fase 0 de `/speckit.plan` para `specs/005-productos-existencias`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. `stock_actual` se conserva y la API lo llama `existencia`; se agregan `codigo`, `tipo`, `u…

- **Decision**: `stock_actual` se conserva y la API lo llama `existencia`; se agregan `codigo`, `tipo`, `unidad`, `costo_promedio`, `contiene_alcohol`, fechas y estado `agotado`
- **Rationale**: Mínimo cambio

## R2. `movimientos_inventario.cantidad` con signo; `fecha` = hora del servidor y `fecha_referenc…

- **Decision**: `movimientos_inventario.cantidad` con signo; `fecha` = hora del servidor y `fecha_referencia` = fecha que digita el usuario (HU-26)
- **Rationale**: Constitución IV y HU-26

## R3. La existencia inicial se permite una vez (se detecta un movimiento `inicial`); la segunda …

- **Decision**: La existencia inicial se permite una vez (se detecta un movimiento `inicial`); la segunda vez → 409 «…Use Ajustar existencias.»
- **Rationale**: HU-26 esc. 3

## R4. Ajustes manuales controlan negativo **y** máximo; compras solo negativo (caso límite: se a…

- **Decision**: Ajustes manuales controlan negativo **y** máximo; compras solo negativo (caso límite: se acepta sobre el máximo y se advierte en el reporte con `sobreMaximo`)
- **Rationale**: RN-08 + caso límite

## R5. Nivel: rojo `existencia ≤ mínimo`; amarillo hasta `mínimo + max(1, ⌈20 % (máx − mín)⌉)`; v…

- **Decision**: Nivel: rojo `existencia ≤ mínimo`; amarillo hasta `mínimo + max(1, ⌈20 % (máx − mín)⌉)`; verde el resto
- **Rationale**: HU-27 («cerca del mínimo» no estaba cuantificado)

## R6. Estados manuales solo `activo`/`inactivo`; `agotado` lo pone el sistema; activar sin exist…

- **Decision**: Estados manuales solo `activo`/`inactivo`; `agotado` lo pone el sistema; activar sin existencia deja `agotado`
- **Rationale**: FR-007, FR-008, RN-09

## R7. Alerta inmediata solo al **cruzar** el mínimo (antes > mínimo, después ≤ mínimo), enviada …

- **Decision**: Alerta inmediata solo al **cruzar** el mínimo (antes > mínimo, después ≤ mínimo), enviada después del COMMIT y sin deshacer la operación si el correo falla
- **Rationale**: HU-32 esc. 1 sin repetir correos en cada venta

## R8. Diaria/semanal: `enviarResumenSiCorresponde()` revisa cada hora (programador en `index.js`…

- **Decision**: Diaria/semanal: `enviarResumenSiCorresponde()` revisa cada hora (programador en `index.js`) y usa `config_alertas_stock.ultimo_envio`; `POST /configuracion/alertas-stock/enviar-resumen` lo fuerza
- **Rationale**: HU-32 esc. 2

## R9. TBD-10: cócteles como producto con existencia propia

- **Decision**: TBD-10: cócteles como producto con existencia propia
- **Rationale**: Supuesto del SRS

## R10. Costo promedio ponderado se recalcula al recibir compras (lo usa la 006)

- **Decision**: Costo promedio ponderado se recalcula al recibir compras (lo usa la 006)
- **Rationale**: Atributo `costo_promedio` de la spec

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Reporte solo JSON (FR-009 pide PDF/CSV) | Decisión del equipo | — |
