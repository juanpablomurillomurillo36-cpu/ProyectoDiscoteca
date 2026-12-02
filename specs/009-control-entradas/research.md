# Research: Control de entradas

Fase 0 de `/speckit.plan` para `specs/009-control-entradas`. Cada decisión técnica del [plan](plan.md) con su justificación; las alternativas descartadas están en «Complexity Tracking».

## Contexto técnico común

- **Stack**: Node.js ≥ 20, Express 5, MySQL 8 (mysql2), JWT, bcryptjs; Jest + Supertest; Postman/Newman.
- **Arquitectura**: capas POO (modelos con campos privados, servicios singleton, controladores, rutas) según la constitución v2.0.0.
- **Restricción**: cambio mínimo al schema existente, documentado en `BACKEND/database/CAMBIOS.md`.

## R1. Noche de operación: antes de las 12:00 pertenece al día anterior (`REGLAS_INGRESO.HORA_COR…

- **Decision**: Noche de operación: antes de las 12:00 pertenece al día anterior (`REGLAS_INGRESO.HORA_CORTE_NOCHE`)
- **Rationale**: La operación cruza la medianoche; horario por confirmar (TBD-06)

## R2. Se conservan `fecha`, `hora`, `puerta_acceso`, `validado_por` (→ `idUsuario` del empleado)…

- **Decision**: Se conservan `fecha`, `hora`, `puerta_acceso`, `validado_por` (→ `idUsuario` del empleado), `estado='valido'`; se agregan `tipo`, `noche_operacion`, `metodo`, `prioritario`
- **Rationale**: Mínimo cambio

## R3. Denegado → 409 «Denegado: <motivo>» con `detalles: [{ campo: 'motivo', mensaje: '<codigo>'…

- **Decision**: Denegado → 409 «Denegado: <motivo>» con `detalles: [{ campo: 'motivo', mensaje: '<codigo>' }]`; el intento se guarda en `intentos_fallidos`
- **Rationale**: Constitución (409 regla) y FR-007

## R4. Orden de validación: QR existe → QR activo → cliente activo → mayor de edad (sin fecha de …

- **Decision**: Orden de validación: QR existe → QR activo → cliente activo → mayor de edad (sin fecha de nacimiento = no verificable = denegado) → no adentro → aforo
- **Rationale**: RN-15 / RNF-SAF-01

## R5. Doble lectura: mismo QR con entrada en los últimos 10 s y sin salida posterior → 200 con `…

- **Decision**: Doble lectura: mismo QR con entrada en los últimos 10 s y sin salida posterior → 200 con `duplicado: true` y el resultado anterior
- **Rationale**: Caso límite

## R6. «Adentro» = entradas − salidas del cliente en la noche actual > 0; noches anteriores no cu…

- **Decision**: «Adentro» = entradas − salidas del cliente en la noche actual > 0; noches anteriores no cuentan
- **Rationale**: Caso límite

## R7. Salida: acepta QR activo o inactivo o id; exige entrada abierta

- **Decision**: Salida: acepta QR activo o inactivo o id; exige entrada abierta
- **Rationale**: HU-61 esc. 2

## R8. Un QR inactivo no se reactiva (409): se genera uno nuevo (`POST /clientes/:id/qr`)

- **Decision**: Un QR inactivo no se reactiva (409): se genera uno nuevo (`POST /clientes/:id/qr`)
- **Rationale**: RN-16

## R9. Registro rápido con categoría «General» por defecto; documento existente → 200 con el clie…

- **Decision**: Registro rápido con categoría «General» por defecto; documento existente → 200 con el cliente
- **Rationale**: FR-001, FR-002

## R10. TBD-04/08: aforo único 300 / 90 % configurable; sin cover

- **Decision**: TBD-04/08: aforo único 300 / 90 % configurable; sin cover
- **Rationale**: Decisión del equipo

## R11. `ingresoService.suscribirEntrada(fn)` permite que la 019 acumule puntos dentro de la misma…

- **Decision**: `ingresoService.suscribirEntrada(fn)` permite que la 019 acumule puntos dentro de la misma transacción
- **Rationale**: Bajo acoplamiento

## R12. El modo «sin conexión» es del frontend: la API no acepta ingresos diferidos

- **Decision**: El modo «sin conexión» es del frontend: la API no acepta ingresos diferidos
- **Rationale**: Caso límite

## Alternativas descartadas

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Sin `qr.png` / PDF (FR-003) y reporte JSON (FR-011) | Decisión «solo JSON»; el frontend dibuja el QR con `contenido` | — |
