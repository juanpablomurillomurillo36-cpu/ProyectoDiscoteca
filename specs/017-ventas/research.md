# Research: Ventas

Fase 0 de `/speckit.plan` para `specs/017-ventas`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Se conservan las tablas `ventas` y `detalle_ventas`. Se agregan: cliente opcional, `id_ped…

- **Decision**: Se conservan las tablas `ventas` y `detalle_ventas`. Se agregan: cliente opcional, `id_pedido`, `id_usuario`, el desglose de totales, el motivo de anulación y `existencias_descontadas`. El detalle admite un producto o un servicio y lleva un descuento en monto
- **Rationale**: FR-001, RN-33

## R2. `comprobante_no` es `V-` seguido del id con 6 dígitos: consecutivo y nunca se reutiliza

- **Decision**: `comprobante_no` es `V-` seguido del id con 6 dígitos: consecutivo y nunca se reutiliza
- **Rationale**: RN-33

## R3. Precios del catálogo. El descuento de cada línea es el % VIP de consumo (`vipService.benef…

- **Decision**: Precios del catálogo. El descuento de cada línea es el % VIP de consumo (`vipService.beneficiosDe`) más un descuento manual en monto, que no puede superar el subtotal (422). El total debe ser mayor que 0
- **Rationale**: FR-002

## R4. El `estado` de la venta es `pagada` por defecto; también se acepta `pendiente`. La venta p…

- **Decision**: El `estado` de la venta es `pagada` por defecto; también se acepta `pendiente`. La venta pendiente no descuenta existencias hasta quedar pagada
- **Rationale**: FR-003, RN-34

## R5. `existencias_descontadas` evita descontar dos veces, porque el pedido ya descontó al entre…

- **Decision**: `existencias_descontadas` evita descontar dos veces, porque el pedido ya descontó al entregar. Al anular una venta pagada se devuelven las existencias con movimientos `anulacion`
- **Rationale**: RN-34

## R6. Puntos: los suscriptores de `suscribirPago` devuelven los puntos y se guardan en `ventas.p…

- **Decision**: Puntos: los suscriptores de `suscribirPago` devuelven los puntos y se guardan en `ventas.puntos`. Los de `suscribirAnulacion` los revierten. Ambos corren en la misma transacción
- **Rationale**: FR-003, FR-008

## R7. Cobro de un pedido: solo si está `entregado`. Copia sus líneas y precios, aplica el VIP de…

- **Decision**: Cobro de un pedido: solo si está `entregado`. Copia sus líneas y precios, aplica el VIP del cliente del pedido y lo pasa a `pagado` con `pedidoService.marcarPagado`. La advertencia de consumo mínimo va en `meta.advertencias` y no impide el cobro
- **Rationale**: FR-004, FR-005

## R8. El consumo mínimo es el del espacio de la reserva del pedido, comparado con la suma de las…

- **Decision**: El consumo mínimo es el del espacio de la reserva del pedido, comparado con la suma de las ventas pagadas de los pedidos de esa reserva
- **Rationale**: FR-005

## R9. FR-012 (TBD-03): precios con impuestos incluidos, `impuesto` = 0 y comprobante interno sin…

- **Decision**: FR-012 (TBD-03): precios con impuestos incluidos, `impuesto` = 0 y comprobante interno sin factura electrónica DIAN. La nota va en el comprobante
- **Rationale**: Decisión del equipo

## R10. El comprobante se entrega en JSON (la impresión queda para el frontend) y solo para ventas…

- **Decision**: El comprobante se entrega en JSON (la impresión queda para el frontend) y solo para ventas pagadas (409). Se envía por `notificador`, que en la 018 usa Telegram y, si no hay, el correo
- **Rationale**: FR-009, FR-010

## R11. El reporte cuenta solo ventas pagadas: total, cantidad, ticket promedio, descuentos, total…

- **Decision**: El reporte cuenta solo ventas pagadas: total, cantidad, ticket promedio, descuentos, totales por periodo y por método, y los 10 productos más vendidos
- **Rationale**: FR-011

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Listado, comprobante y reporte solo en JSON (FR-006, FR-009, FR-011) | Decisión del equipo | — |
