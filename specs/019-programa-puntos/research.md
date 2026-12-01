# Research: Programa de puntos

Fase 0 de `/speckit.plan` para `specs/019-programa-puntos`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. El saldo sigue en `clientes.puntos_acumulados` (007) y se agrega `fecha_actualizacion_punt…

- **Decision**: El saldo sigue en `clientes.puntos_acumulados` (007) y se agrega `fecha_actualizacion_puntos`. Todo cambio pasa por el kardex `movimientos_puntos`. El saldo semilla se cargó como movimiento `ajuste` «Saldo inicial», para que SC-001 se cumpla desde el inicio
- **Rationale**: Cambio mínimo, SC-001

## R2. FR-011 (TBD-07): las reglas semilla son 1 punto por $ 1.000 y 10 puntos por ingreso; los p…

- **Decision**: FR-011 (TBD-07): las reglas semilla son 1 punto por $ 1.000 y 10 puntos por ingreso; los puntos no vencen
- **Rationale**: Decisión del equipo

## R3. Cálculo de una venta: si la línea tiene regla por producto o por servicio, da `puntos × ca…

- **Decision**: Cálculo de una venta: si la línea tiene regla por producto o por servicio, da `puntos × cantidad`; las demás líneas suman su **neto** (después de los descuentos VIP y manual) para la regla por valor, a razón de `⌊suma / valorBase⌋ × puntos`. El total se multiplica por el `multiplicadorPuntos` del nivel VIP y se redondea hacia abajo
- **Rationale**: FR-001, FR-005, RN-38

## R4. Solo puede haber una regla activa por tipo (y por producto o servicio); otra → 409. `valor…

- **Decision**: Solo puede haber una regla activa por tipo (y por producto o servicio); otra → 409. `valorBase` solo existe en la regla por valor
- **Rationale**: FR-001

## R5. Venta: los puntos se otorgan al quedar pagada (al registrarla, al pasar de pendiente a pag…

- **Decision**: Venta: los puntos se otorgan al quedar pagada (al registrarla, al pasar de pendiente a pagada o al cobrar un pedido) y se guardan en `ventas.puntos`. El comprobante de la 017 muestra `puntosOtorgados` y `saldoPuntos`
- **Rationale**: FR-005, FR-006

## R6. Anulación: se revierte el neto de puntos de esa venta. Si ya se canjearon, se revierte sol…

- **Decision**: Anulación: se revierte el neto de puntos de esa venta. Si ya se canjearon, se revierte solo lo que alcanza el saldo (nunca queda negativo) y la descripción lo indica
- **Rationale**: RN-38, RN-39

## R7. Ingreso: con la regla por ingreso, `puntos × multiplicador` una sola vez por noche de oper…

- **Decision**: Ingreso: con la regla por ingreso, `puntos × multiplicador` una sola vez por noche de operación, garantizado por UNIQUE (`id_cliente`, `noche_ingreso`) más la consulta previa
- **Rationale**: HU-136 esc. 2

## R8. Canje: se identifica al cliente por id o QR. Cliente inexistente → 404 «Cliente no encontr…

- **Decision**: Canje: se identifica al cliente por id o QR. Cliente inexistente → 404 «Cliente no encontrado»; inactivo → 409; recompensa inexistente → 404; inactiva o con stock 0 → 409; saldo insuficiente → 409 con el saldo y los puntos requeridos. Se descuenta el stock y se emite el comprobante `C-` + id del movimiento con el saldo anterior y el nuevo. Dos canjes simultáneos se serializan con el bloqueo del cliente
- **Rationale**: FR-007, FR-008, caso límite

## R9. Recompensas: `producto_gratis` exige producto y `descuento` exige valor; `stock` NULL sign…

- **Decision**: Recompensas: `producto_gratis` exige producto y `descuento` exige valor; `stock` NULL significa ilimitado. El Empleado las consulta para canjear
- **Rationale**: FR-002

## R10. Permisos en el módulo `programa_puntos` y el de canje se llama `programa_puntos.canjes`: l…

- **Decision**: Permisos en el módulo `programa_puntos` y el de canje se llama `programa_puntos.canjes`: la prueba HU-06 de la 001 crea `puntos.canjear`, espera que su módulo tenga un solo permiso y que la búsqueda «canjear» solo lo encuentre a él
- **Rationale**: Compatibilidad

## R11. Reporte en JSON: acumulados, canjeados, revertidos, ajustes, canjes por recompensa, activi…

- **Decision**: Reporte en JSON: acumulados, canjeados, revertidos, ajustes, canjes por recompensa, actividad diaria, los 10 clientes que más acumularon y el saldo vigente total
- **Rationale**: FR-009, decisión del equipo

## R12. Numeración: RN-38 y RN-39 son las del SRS para esta spec; la regla nueva de canal de la 01…

- **Decision**: Numeración: RN-38 y RN-39 son las del SRS para esta spec; la regla nueva de canal de la 018 pasó a ser RN-38b
- **Rationale**: Trazabilidad

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Ganchos entre servicios | La acumulación debe estar en la misma transacción que la venta o el ingreso | Un endpoint aparte permitiría saldos inconsistentes |
| Reporte solo JSON | Decisión del equipo | — |
